

(function() {
  'use strict';


  const keyMap = new Map(); 
  let audioUnlocked = false;


  function selectElements() {
    const keys = document.querySelectorAll('.key');
    const audios = document.querySelectorAll('audio[data-key]');
    
    console.log(`Found ${keys.length} keys and ${audios.length} audio elements`);
    
   
    keys.forEach(key => {
      const keyCode = key.dataset.key;
      const audio = document.querySelector(`audio[data-key="${keyCode}"]`);
      
      if (audio) {
        keyMap.set(keyCode, { key, audio });
        console.log(`Mapped key ${keyCode} to ${key.querySelector('.sound').textContent}`);
      } else {
        console.warn(`No audio found for key ${keyCode}`);
      }
    });
    
    console.log(`Initialized ${keyMap.size} drum keys`);
  }


  function setupAudioUnlock() {
  
    const silentAudio = new Audio();
    silentAudio.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
    
    function unlockAudio() {
      if (audioUnlocked) return;
      
      silentAudio.play()
        .then(() => {
          audioUnlocked = true;
          console.log('Audio context unlocked successfully');
        })
        .catch(err => {
          console.log('Audio unlock failed:', err.message);
        });
    }
    
  
    document.addEventListener('click', unlockAudio, { once: true });
    document.addEventListener('touchstart', unlockAudio, { once: true });
    document.addEventListener('keydown', unlockAudio, { once: true });
  }


  function playSound(keyCode) {
    console.log(`Attempting to play sound for keyCode: ${keyCode}`);
    
    const elements = keyMap.get(keyCode);
    
    if (!elements) {
      console.warn(`No elements found for keyCode: ${keyCode}`);
      return;
    }
    
    const { key, audio } = elements;
    
    try {
     
      audio.currentTime = 0;
      
     
      addPlayingClass(key);
      
    
      const playPromise = audio.play();
      
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            console.log(`Audio playing successfully for ${key.querySelector('.sound').textContent}`);
          })
          .catch(err => {
            console.warn('Audio play failed:', err.message);
            
           
            if (!audioUnlocked) {
              setupAudioUnlock();
            }
          });
      }
    } catch (err) {
      console.warn('Audio playback error:', err.message);
    }
  }


  function addPlayingClass(keyElement) {
    keyElement.classList.add('playing');
  }

  function removePlayingClass(keyElement) {
    keyElement.classList.remove('playing');
  }


  function addKeyboardListeners() {
    document.addEventListener('keydown', (event) => {
    
      if (event.repeat) return;
      
      const keyCode = event.keyCode || event.which;
      
      if (keyCode) {
        console.log(`Keyboard pressed: ${event.key} (${keyCode})`);
        playSound(keyCode.toString());
      }
    });
  }


  function addPointerListeners() {
    keyMap.forEach((elements, keyCode) => {
      const { key } = elements;
      
  
      key.addEventListener('click', () => {
        console.log(`Mouse clicked on key ${keyCode}`);
        playSound(keyCode);
      });
      
   
      key.addEventListener('touchstart', (event) => {
        event.preventDefault();
        console.log(`Touch started on key ${keyCode}`);
        playSound(keyCode);
      }, { passive: false });
    });
  }

 
  function removePlayingOnTransition() {
    keyMap.forEach((elements) => {
      const { key } = elements;
      
      key.addEventListener('transitionend', (event) => {
        
        if (event.propertyName === 'transform') {
          removePlayingClass(key);
        }
      });
    });
  }

  
  function setupOptionalControls() {
    
    const volumeControl = document.querySelector('input[type="range"]#volume');
    if (volumeControl) {
      volumeControl.addEventListener('input', (event) => {
        const volume = parseFloat(event.target.value) / 100;
        keyMap.forEach((elements) => {
          elements.audio.volume = volume;
        });
      });
      
      
      const initialVolume = volumeControl.value / 100;
      keyMap.forEach((elements) => {
        elements.audio.volume = initialVolume;
      });
      
      console.log('Volume control initialized');
    }
    
    
    const muteButton = document.querySelector('#mute');
    if (muteButton) {
      let isMuted = false;
      
      muteButton.addEventListener('click', () => {
        isMuted = !isMuted;
        const volume = isMuted ? 0 : (volumeControl ? parseFloat(volumeControl.value) / 100 : 1);
        
        keyMap.forEach((elements) => {
          elements.audio.volume = volume;
        });
        
        
        muteButton.textContent = isMuted ? '🔊 Unmute' : '🔇 Mute';
        
        console.log(`Audio ${isMuted ? 'muted' : 'unmuted'}`);
      });
      
      console.log('Mute control initialized');
    }
  }

  function init() {
    try {
      console.log('Starting JS Drum Kit initialization...');
      
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
        return;
      }
      
      selectElements();
      setupAudioUnlock();
      addKeyboardListeners();
      addPointerListeners();
      removePlayingOnTransition();
      setupOptionalControls();
      
      console.log('JS Drum Kit initialized successfully!');
      console.log('Try pressing A, S, D, F, G, H, J, K, L keys or clicking on the cards');
      
    } catch (error) {
      console.error('Initialization failed:', error);
    }
  }


  init();

})();
