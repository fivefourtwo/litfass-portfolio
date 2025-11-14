import React, { createContext, useState } from 'react';

export const SceneContext = createContext(null);

export function SceneProvider({ children }) {
  const [selectedPosterIndex, setSelectedPosterIndex] = useState(null);

  return (
    <SceneContext.Provider value={{ selectedPosterIndex, setSelectedPosterIndex }}>
      {children}
    </SceneContext.Provider>
  );
}

