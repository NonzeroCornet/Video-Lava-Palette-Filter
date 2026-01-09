let imageToVideoBase64 = (imageFile, callback) => {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  const img = new Image();
  img.onload = function () {
    canvas.width = Math.min(img.width, 500);
    canvas.height = Math.min(img.width, 500) * (img.height / img.width);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const stream = canvas.captureStream(12);
    const mediaRecorder = new MediaRecorder(stream, { mimeType: "video/webm" });
    const chunks = [];

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunks, { type: "video/webm" });
      const reader = new FileReader();

      reader.onloadend = function () {
        if (typeof callback === "function") {
          callback(reader.result);
        }
      };

      reader.readAsDataURL(blob);
    };

    mediaRecorder.start();
    setTimeout(() => {
      mediaRecorder.stop();
    }, 500);
  };

  img.src = URL.createObjectURL(imageFile);
};

let processImage = async (file, outputCanvas, effectFunc, postEffect) => {
  const ctx = outputCanvas.getContext("2d");

  if (file) {
    imageToVideoBase64(file, (base64) => {
      const video = document.createElement("video");
      video.autoplay = true;
      video.loop = true;

      const URL = window.URL || window.webkitURL;
      video.src = base64;

      video.onplay = function () {
        outputCanvas.width = video.videoWidth;
        outputCanvas.height = video.videoHeight;

        const interval = 1000 / 30;
        setInterval(function () {
          ctx.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);

          const imageData = ctx.getImageData(
            0,
            0,
            video.videoWidth,
            video.videoHeight
          );
          const pixels = imageData.data;

          for (let i = 0; i < pixels.length; i += 4) {
            const pixel = {
              red: pixels[i],
              green: pixels[i + 1],
              blue: pixels[i + 2],
              alpha: pixels[i + 3],
            };

            const editedPixel = effectFunc(pixel);

            pixels[i] = editedPixel.red;
            pixels[i + 1] = editedPixel.green;
            pixels[i + 2] = editedPixel.blue;
            pixels[i + 3] = editedPixel.alpha;
          }

          ctx.putImageData(imageData, 0, 0);
          postEffect(ctx);
        }, interval);
      };
    });
  }
};

let processVideo = async (file, outputCanvas, effectFunc, postEffect) => {
  const ctx = outputCanvas.getContext("2d");

  if (file) {
    const video = document.createElement("video");
    video.autoplay = true;
    video.loop = true;

    const URL = window.URL || window.webkitURL;
    video.src = URL.createObjectURL(file);

    video.onplay = function () {
      outputCanvas.width = video.videoWidth;
      outputCanvas.height = video.videoHeight;

      const interval = 1000 / 30;
      setInterval(function () {
        ctx.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);

        const imageData = ctx.getImageData(
          0,
          0,
          video.videoWidth,
          video.videoHeight
        );
        const pixels = imageData.data;

        for (let i = 0; i < pixels.length; i += 4) {
          const pixel = {
            red: pixels[i],
            green: pixels[i + 1],
            blue: pixels[i + 2],
            alpha: pixels[i + 3],
          };

          const editedPixel = effectFunc(pixel);

          pixels[i] = editedPixel.red;
          pixels[i + 1] = editedPixel.green;
          pixels[i + 2] = editedPixel.blue;
          pixels[i + 3] = editedPixel.alpha;
        }

        ctx.putImageData(imageData, 0, 0);
        postEffect(ctx);
      }, interval);
    };
  }
};

function processMedia(file, canvas, effectFunc, postEffect) {
  if (file.type.startsWith("image")) {
    return processImage(file, canvas, effectFunc, postEffect);
  } else {
    return processVideo(file, canvas, effectFunc, postEffect);
  }
}
