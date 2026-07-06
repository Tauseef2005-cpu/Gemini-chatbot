/* Local Desktop Notifications and Text to Speech Synthesizer */
import { Toast } from '../components/Toast.js';

export const notifications = {
  // Show system notification if granted
  async notify(title, options = {}) {
    if (!('Notification' in window)) return;
    
    if (Notification.permission === 'granted') {
      new Notification(title, options);
    } else if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        new Notification(title, options);
      }
    }
  },

  // Text-To-Speech synthetics reader (running 100% offline via browser engine)
  speak(text) {
    if (!('speechSynthesis' in window)) {
      return Toast.show('TTS is not supported in this offline browser environment.', 'warning');
    }

    // Stop current speaking voice if running
    window.speechSynthesis.cancel();

    // Limit length to keep buffer size reasonable
    const cleanedText = text.replace(/```[\s\S]*?```/g, '[Code block omitted]').slice(0, 300);
    const utterance = new SpeechSynthesisUtterance(cleanedText);
    
    // Choose standard english voice if available
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(v => v.lang.startsWith('en'));
    if (englishVoice) {
      utterance.voice = englishVoice;
    }

    utterance.pitch = 1.0;
    utterance.rate = 1.05;

    utterance.onstart = () => {
      // Toggle speaking orb state if connected
      if (window.AppInstance && window.AppInstance.chatWindow && window.AppInstance.chatWindow.orb) {
        window.AppInstance.chatWindow.orb.setState('speaking');
      }
    };

    utterance.onend = () => {
      if (window.AppInstance && window.AppInstance.chatWindow && window.AppInstance.chatWindow.orb) {
        window.AppInstance.chatWindow.orb.setState('idle');
      }
    };

    window.speechSynthesis.speak(utterance);
    Toast.show('Speaking message audio...', 'info');
  },

  stopSpeaking() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }
};
