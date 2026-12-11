import crypto from 'node:crypto';

function hmac(key, data) {
  return crypto.createHmac('sha256', key).update(data).digest();
}

function sha256Hex(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

async function callEc2(action, params, { accessKeyId, secretAccessKey, region }) {
  const host = `ec2.${region}.amazonaws.com`;
  const endpoint = `https://${host}/`;
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);

  const query = new URLSearchParams({
    Action: action,
    Version: '2016-11-15',
    ...params,
  });
  query.sort();
  const body = query.toString();

  const canonicalHeaders = `content-type:application/x-www-form-urlencoded\nhost:${host}\nx-amz-date:${amzDate}\n`;
  const signedHeaders = 'content-type;host;x-amz-date';
  const canonicalRequest = [
    'POST',
    '/',
    '',
    canonicalHeaders,
    signedHeaders,
    sha256Hex(body),
  ].join('\n');

  const credentialScope = `${dateStamp}/${region}/ec2/aws4_request`;
  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join('\n');

  const kDate = hmac(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, 'ec2');
  const kSigning = hmac(kService, 'aws4_request');
  const signature = crypto.createHmac('sha256', kSigning).update(stringToSign).digest('hex');

  const authorization = `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'X-Amz-Date': amzDate,
      Authorization: authorization,
    },
    body,
    signal: AbortSignal.timeout(8000),
  });
  return res.text();
}

async function checkBackendHealth(backendUrl) {
  if (!backendUrl) return false;
  try {
    const res = await fetch(`${backendUrl.replace(/\/+$/, '')}/api/health`, {
      signal: AbortSignal.timeout(3500),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export default async function handler(req, res) {
  const backendUrl = (process.env.VITE_API_BASE_URL || process.env.BACKEND_URL || '').trim();
  const wake = req.query?.wake === '1' || req.method === 'POST';

  if (await checkBackendHealth(backendUrl)) {
    return res.status(200).json({ state: 'ready', backendConfigured: Boolean(backendUrl) });
  }

  const accessKeyId = (process.env.AWS_ACCESS_KEY_ID || '').trim();
  const secretAccessKey = (process.env.AWS_SECRET_ACCESS_KEY || '').trim();
  const region = (process.env.AWS_REGION || '').trim();
  const instanceId = (process.env.AWS_EC2_INSTANCE_ID || '').trim();

  if (!accessKeyId || !secretAccessKey || !region || !instanceId) {
    return res.status(200).json({
      state: backendUrl ? 'waking' : 'unconfigured',
      backendConfigured: Boolean(backendUrl),
      ec2Configured: false,
    });
  }

  try {
    const awsCreds = { accessKeyId, secretAccessKey, region };
    const descXml = await callEc2('DescribeInstances', { 'InstanceId.1': instanceId }, awsCreds);
    const stateMatch = descXml.match(/<instanceState>[\s\S]*?<name>(.*?)<\/name>/);
    const ec2State = stateMatch ? stateMatch[1] : 'unknown';

    if (wake && ec2State === 'stopped') {
      await callEc2('StartInstances', { 'InstanceId.1': instanceId }, awsCreds);
      return res.status(200).json({
        state: 'waking',
        ec2State: 'starting',
        backendConfigured: Boolean(backendUrl),
        ec2Configured: true,
      });
    }

    return res.status(200).json({
      state: 'waking',
      ec2State,
      backendConfigured: Boolean(backendUrl),
      ec2Configured: true,
    });
  } catch (err) {
    return res.status(200).json({
      state: 'waking',
      ec2State: 'error',
      detail: err?.message || 'Failed to query EC2',
      backendConfigured: Boolean(backendUrl),
      ec2Configured: true,
    });
  }
}
