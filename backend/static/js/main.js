document.addEventListener("DOMContentLoaded", () => {
    const fileInput = document.getElementById("fileInput");
    const dropzone = document.getElementById("dropzone");
    const dropzoneContent = document.getElementById("dropzoneContent");
    const dropzonePreview = document.getElementById("dropzonePreview");
    const previewImage = document.getElementById("previewImage");
    const previewFilename = document.getElementById("previewFilename");
    const previewFilesize = document.getElementById("previewFilesize");
    const changeFileBtn = document.getElementById("changeFileBtn");
    const uploadForm = document.getElementById("uploadForm");
    const analysisOverlay = document.getElementById("analysisOverlay");
    const scanStageText = document.getElementById("scanStageText");
    const clearHistoryBtn = document.getElementById("clearHistoryBtn");

    const MAX_SIZE_MB = 10;
    const ALLOWED_EXTS = ["jpg", "jpeg", "png"];

    let selectedFile = null;

    // --- 1. Dropzone Events ---
    if (dropzone && fileInput) {
        dropzone.addEventListener("click", (e) => {
            if (e.target.closest("#changeFileBtn") || e.target.closest("#startAuditBtn")) {
                return;
            }
            if (dropzonePreview.classList.contains("hidden")) {
                fileInput.click();
            }
        });

        ["dragenter", "dragover"].forEach((eventName) => {
            dropzone.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
                dropzone.classList.add("dragover");
            });
        });

        ["dragleave", "drop"].forEach((eventName) => {
            dropzone.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
                dropzone.classList.remove("dragover");
            });
        });

        dropzone.addEventListener("drop", (e) => {
            const files = e.dataTransfer.files;
            if (files && files.length > 0) {
                handleFileSelection(files[0]);
            }
        });

        fileInput.addEventListener("change", (e) => {
            if (fileInput.files && fileInput.files.length > 0) {
                handleFileSelection(fileInput.files[0]);
            }
        });

        changeFileBtn?.addEventListener("click", (e) => {
            e.stopPropagation();
            fileInput.value = "";
            fileInput.click();
        });
    }

    function handleFileSelection(file) {
        const ext = file.name.split(".").pop().toLowerCase();
        if (!ALLOWED_EXTS.includes(ext)) {
            alert(`Unsupported format: .${ext}. Please upload a JPG, JPEG, or PNG image.`);
            return;
        }

        const sizeMB = file.size / (1024 * 1024);
        if (sizeMB > MAX_SIZE_MB) {
            alert(`File size (${sizeMB.toFixed(2)} MB) exceeds the 10 MB limit.`);
            return;
        }

        selectedFile = file;
        previewFilename.textContent = file.name;
        previewFilesize.textContent = `${sizeMB.toFixed(2)} MB`;

        const reader = new FileReader();
        reader.onload = (e) => {
            previewImage.src = e.target.result;
            dropzoneContent.classList.add("hidden");
            dropzonePreview.classList.remove("hidden");
        };
        reader.readAsDataURL(file);
    }

    // --- 2. Pipeline Animation & Submission ---
    if (uploadForm) {
        uploadForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            if (!selectedFile) {
                alert("Please select an image file first.");
                return;
            }

            // Show radar overlay modal
            analysisOverlay.classList.remove("hidden");
            
            // Trigger multi-step visual pipeline sequence
            const steps = [
                { id: "step-init", text: "Initializing forensic analysis..." },
                { id: "step-ai", text: "Running AI detector (Vision Transformer)..." },
                { id: "step-ela", text: "Running Error Level Analysis (ELA Q90)..." },
                { id: "step-fft", text: "Running 2D Fast Fourier Transform (FFT)..." },
                { id: "step-noise", text: "Running 32x32 block noise analysis..." },
                { id: "step-meta", text: "Reading structural & EXIF metadata..." },
                { id: "step-fuse", text: "Calculating final verdict & evidence synthesis..." }
            ];

            let stepIndex = 0;
            const stepInterval = setInterval(() => {
                if (stepIndex < steps.length) {
                    const prevStep = steps[stepIndex - 1];
                    if (prevStep) {
                        const prevEl = document.getElementById(prevStep.id);
                        prevEl.classList.remove("active");
                        prevEl.classList.add("completed");
                        const icon = prevEl.querySelector(".step-indicator");
                        if (icon) icon.innerHTML = `<i data-lucide="check"></i>`;
                    }
                    const currentStep = steps[stepIndex];
                    const currEl = document.getElementById(currentStep.id);
                    currEl.classList.add("active");
                    scanStageText.textContent = currentStep.text;
                    if (window.lucide) lucide.createIcons();
                    stepIndex++;
                }
            }, 500);

            const formData = new FormData();
            formData.append("image", selectedFile);

            try {
                const response = await fetch("/analyze", {
                    method: "POST",
                    body: formData
                });

                const data = await response.json();
                clearInterval(stepInterval);

                if (data.success && data.redirect_url) {
                    scanStageText.textContent = "Forensic synthesis complete. Redirecting...";
                    setTimeout(() => {
                        window.location.href = data.redirect_url;
                    }, 400);
                } else {
                    analysisOverlay.classList.add("hidden");
                    alert(data.error || "Analysis failed. Please try a different image.");
                }
            } catch (err) {
                clearInterval(stepInterval);
                analysisOverlay.classList.add("hidden");
                alert("Network error occurred while connecting to the forensic backend.");
                console.error(err);
            }
        });
    }

    // --- 3. Clear History Action ---
    if (clearHistoryBtn) {
        clearHistoryBtn.addEventListener("click", async () => {
            if (!confirm("Are you sure you want to clear all forensic audit history and remove uploaded images?")) {
                return;
            }

            try {
                const response = await fetch("/clear_history", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" }
                });
                const res = await response.json();
                if (res.success) {
                    window.location.reload();
                } else {
                    alert(res.error || "Failed to clear history.");
                }
            } catch (e) {
                alert("Error clearing audit history.");
            }
        });
    }

    // --- 4. Benchmark Preset Test Generator ---
    const sampleButtons = document.querySelectorAll(".sample-btn");
    sampleButtons.forEach((btn) => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const type = btn.getAttribute("data-sample");
            generateSampleImageBlob(type);
        });
    });

    function generateSampleImageBlob(type) {
        const canvas = document.createElement("canvas");
        canvas.width = 400;
        canvas.height = 400;
        const ctx = canvas.getContext("2d");

        if (type === "authentic") {
            // Natural gradient with uniform sensor noise
            const grad = ctx.createLinearGradient(0, 0, 400, 400);
            grad.addColorStop(0, "#2c3e50");
            grad.addColorStop(1, "#3498db");
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 400, 400);

            // Add simulated natural optical grain
            const imgData = ctx.getImageData(0, 0, 400, 400);
            for (let i = 0; i < imgData.data.length; i += 4) {
                const noise = (Math.random() - 0.5) * 12;
                imgData.data[i] += noise;
                imgData.data[i + 1] += noise;
                imgData.data[i + 2] += noise;
            }
            ctx.putImageData(imgData, 0, 0);

            canvas.toBlob((blob) => {
                const file = new File([blob], "camera_sample_iso200.jpg", { type: "image/jpeg" });
                handleFileSelection(file);
            }, "image/jpeg", 0.95);

        } else if (type === "manipulated") {
            // Composite image with distinct spliced block
            ctx.fillStyle = "#1e293b";
            ctx.fillRect(0, 0, 400, 400);

            // Spliced rectangle with different compression/noise
            ctx.fillStyle = "#ef4444";
            ctx.fillRect(100, 100, 200, 200);

            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 20px Inter, sans-serif";
            ctx.fillText("SPLICED REGION", 115, 210);

            canvas.toBlob((blob) => {
                const file = new File([blob], "spliced_composite_photoshop.jpg", { type: "image/jpeg" });
                handleFileSelection(file);
            }, "image/jpeg", 0.85);

        } else if (type === "synthetic") {
            // Highly smooth gradient with mathematical checkerboard high-frequency patterns
            const grad = ctx.createRadialGradient(200, 200, 10, 200, 200, 200);
            grad.addColorStop(0, "#8b5cf6");
            grad.addColorStop(0.5, "#ec4899");
            grad.addColorStop(1, "#3b82f6");
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 400, 400);

            // Transposed convolution checkerboard artifact pattern
            ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
            for (let x = 0; x < 400; x += 4) {
                for (let y = 0; y < 400; y += 4) {
                    if ((x / 4 + y / 4) % 2 === 0) {
                        ctx.fillRect(x, y, 4, 4);
                    }
                }
            }

            canvas.toBlob((blob) => {
                const file = new File([blob], "midjourney_v6_synthetic.png", { type: "image/png" });
                handleFileSelection(file);
            }, "image/png");
        }
    }
});
