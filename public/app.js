const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const statusEl = document.getElementById('status');
const transcriptEl = document.getElementById('transcript');

let pc;
let micStream;
let audioEl;
let dataChannel;

function setStatus(text) {
  statusEl.textContent = text;
}

function addTranscript(line) {
  transcriptEl.textContent += `${line}\n`;
  transcriptEl.scrollTop = transcriptEl.scrollHeight;
}

async function getEphemeralKey() {
  const response = await fetch('/session', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'gpt-4o-realtime-preview'
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(JSON.stringify(data));
  }

  return data.client_secret.value;
}

async function startSession() {
  startBtn.disabled = true;
  setStatus('Requesting session...');

  try {
    const ephemeralKey = await getEphemeralKey();

    pc = new RTCPeerConnection();
    audioEl = document.createElement('audio');
    audioEl.autoplay = true;

    pc.ontrack = (event) => {
      audioEl.srcObject = event.streams[0];
    };

    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    micStream.getTracks().forEach((track) => pc.addTrack(track, micStream));

    dataChannel = pc.createDataChannel('oai-events');
    dataChannel.onmessage = (event) => {
      const message = JSON.parse(event.data);

      if (message.type === 'conversation.item.input_audio_transcription.completed') {
        addTranscript(`You: ${message.transcript}`);
      }

      if (message.type === 'response.audio_transcript.done') {
        addTranscript(`Coach: ${message.transcript}`);
      }
    };

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    const sdpResponse = await fetch(
      'https://api.openai.com/v1/realtime?model=gpt-4o-realtime-preview',
      {
        method: 'POST',
        body: offer.sdp,
        headers: {
          Authorization: `Bearer ${ephemeralKey}`,
          'Content-Type': 'application/sdp'
        }
      }
    );

    const answerSdp = await sdpResponse.text();
    await pc.setRemoteDescription({ type: 'answer', sdp: answerSdp });

    setStatus('Live session connected');
    stopBtn.disabled = false;
  } catch (error) {
    console.error(error);
    addTranscript(`Error: ${error.message}`);
    setStatus('Failed to start session');
    startBtn.disabled = false;
  }
}

function stopSession() {
  if (dataChannel) {
    dataChannel.close();
    dataChannel = null;
  }

  if (pc) {
    pc.getSenders().forEach((sender) => sender.track?.stop());
    pc.close();
    pc = null;
  }

  if (micStream) {
    micStream.getTracks().forEach((track) => track.stop());
    micStream = null;
  }

  if (audioEl) {
    audioEl.srcObject = null;
    audioEl = null;
  }

  setStatus('Idle');
  startBtn.disabled = false;
  stopBtn.disabled = true;
}

startBtn.addEventListener('click', startSession);
stopBtn.addEventListener('click', stopSession);
