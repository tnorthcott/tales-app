import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  API_KEY: '@tales_elevenlabs_api_key',
  VOICE_ID: '@tales_voice_id',
  PARENT_NAME: '@tales_parent_name',
  SETUP_DONE: '@tales_setup_done',
};

const VoiceContext = createContext(null);

export function VoiceProvider({ children }) {
  const [apiKey, setApiKey] = useState('');
  const [voiceId, setVoiceId] = useState('');
  const [parentName, setParentName] = useState('');
  const [isSetUp, setIsSetUp] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [key, vid, name, done] = await AsyncStorage.multiGet([
          KEYS.API_KEY,
          KEYS.VOICE_ID,
          KEYS.PARENT_NAME,
          KEYS.SETUP_DONE,
        ]);
        if (key[1]) setApiKey(key[1]);
        if (vid[1]) setVoiceId(vid[1]);
        if (name[1]) setParentName(name[1]);
        if (done[1] === 'true') setIsSetUp(true);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function saveSetup({ apiKey: key, voiceId: vid, parentName: name }) {
    await AsyncStorage.multiSet([
      [KEYS.API_KEY, key],
      [KEYS.VOICE_ID, vid],
      [KEYS.PARENT_NAME, name],
      [KEYS.SETUP_DONE, 'true'],
    ]);
    setApiKey(key);
    setVoiceId(vid);
    setParentName(name);
    setIsSetUp(true);
  }

  async function updateApiKey(key) {
    await AsyncStorage.setItem(KEYS.API_KEY, key);
    setApiKey(key);
  }

  async function updateParentName(name) {
    await AsyncStorage.setItem(KEYS.PARENT_NAME, name);
    setParentName(name);
  }

  async function updateVoiceId(vid) {
    await AsyncStorage.setItem(KEYS.VOICE_ID, vid);
    setVoiceId(vid);
  }

  async function resetSetup() {
    await AsyncStorage.multiRemove(Object.values(KEYS));
    setApiKey('');
    setVoiceId('');
    setParentName('');
    setIsSetUp(false);
  }

  return (
    <VoiceContext.Provider
      value={{
        apiKey,
        voiceId,
        parentName,
        isSetUp,
        loading,
        saveSetup,
        updateApiKey,
        updateParentName,
        updateVoiceId,
        resetSetup,
      }}
    >
      {children}
    </VoiceContext.Provider>
  );
}

export function useVoice() {
  const ctx = useContext(VoiceContext);
  if (!ctx) throw new Error('useVoice must be used within VoiceProvider');
  return ctx;
}
