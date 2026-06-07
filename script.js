// ==========================================
// VARIABLES
// ==========================================

// Will hold the MediaRecorder object
let mediaRecorder;

// Array to store recorded audio chunks
let audioChunks = [];

// Get Start button from HTML
const startBtn = document.getElementById("startBtn");

// Get Stop button from HTML
const stopBtn = document.getElementById("stopBtn");

// Get audio player
const audioPlayer = document.getElementById("audioPlayer");

// Get textarea for speech text
const transcript = document.getElementById("transcript");

// Get status label
const status = document.getElementById("status");

// ==========================================
// SPEECH RECOGNITION SETUP
// ==========================================

// Browser support check
const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

// Recognition variable
let recognition;

// If speech recognition is available
if (SpeechRecognition) {

    // Create speech recognition object
    recognition = new SpeechRecognition();

    // English language
    // For Bangla use "bn-BD"
    recognition.lang = "en-US";

    // Continue listening
    recognition.continuous = true;

    // Show words while speaking
    recognition.interimResults = true;

    // When speech is detected
    recognition.onresult = (event) => {

        // Empty string
        let text = "";

        // Loop through results
        for (let i = 0; i < event.results.length; i++) {

            // Add transcript text
            text += event.results[i][0].transcript + " ";
        }

        // Show text inside textarea
        transcript.value = text;
    };

    // Error handling
    recognition.onerror = (error) => {
        console.error(error);
    };
}

// ==========================================
// START RECORDING BUTTON
// ==========================================

startBtn.addEventListener("click", async () => {

    try {

        // Ask user for microphone permission
        const stream =
            await navigator.mediaDevices.getUserMedia({
                audio: true
            });

        // Create MediaRecorder
        mediaRecorder =
            new MediaRecorder(stream);

        // Clear old recordings
        audioChunks = [];

        // Every audio chunk received
        mediaRecorder.ondataavailable =
            (event) => {

                // Store chunk
                audioChunks.push(event.data);
            };

        // When recording stops
        mediaRecorder.onstop = () => {

            // Convert chunks into audio file
            const audioBlob =
                new Blob(audioChunks, {
                    type: "audio/webm"
                });

            // Create temporary URL
            const audioURL =
                URL.createObjectURL(audioBlob);

            // Play recording
            audioPlayer.src = audioURL;

            // Create download link
            const link =
                document.createElement("a");

            // Download file URL
            link.href = audioURL;

            // Download filename
            link.download = "recording.webm";

            // Link text
            link.innerText =
                "⬇ Download Recording";

            // Display link
            document.body.appendChild(link);
        };

        // Start recording
        mediaRecorder.start();

        // Start speech recognition
        if (recognition) {
            recognition.start();
        }

        // Disable start button
        startBtn.disabled = true;

        // Enable stop button
        stopBtn.disabled = false;

        // Update status
        status.innerHTML =
            "🔴 Recording...";

        // Add blinking effect
        status.classList.add("recording");

    } catch (error) {

        // User denied permission
        alert(
            "Microphone access denied."
        );

        console.error(error);
    }
});

// ==========================================
// STOP RECORDING BUTTON
// ==========================================

stopBtn.addEventListener("click", () => {

    // Stop recorder if active
    if (
        mediaRecorder &&
        mediaRecorder.state !== "inactive"
    ) {
        mediaRecorder.stop();
    }

    // Stop speech recognition
    if (recognition) {
        recognition.stop();
    }

    // Enable Start button
    startBtn.disabled = false;

    // Disable Stop button
    stopBtn.disabled = true;

    // Update status text
    status.innerHTML =
        "✅ Recording Finished";

    // Remove blinking effect
    status.classList.remove("recording");
});