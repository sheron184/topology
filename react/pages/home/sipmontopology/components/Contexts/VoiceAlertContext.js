import React, { createContext, useState, useEffect } from 'react';

export const VoiceAlertContext = createContext();

export const VoiceAlertProvider = ({ children }) => {
  const [voiceAlertsEnabled, setVoiceAlertsEnabled] = useState(() => {
    const saved = localStorage.getItem('voiceAlertsEnabled');
    return saved !== null ? JSON.parse(saved) : false;
  });

  useEffect(() => {
    localStorage.setItem('voiceAlertsEnabled', JSON.stringify(voiceAlertsEnabled));
  }, [voiceAlertsEnabled]);

  return (
    <VoiceAlertContext.Provider value={{ voiceAlertsEnabled: voiceAlertsEnabled, setVoiceAlertsEnabled: setVoiceAlertsEnabled }}>
      {children}
    </VoiceAlertContext.Provider>
  );
};