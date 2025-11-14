import React, { useState, useContext, useEffect } from 'react';
import { Canvas } from "@react-three/fiber";
import { Experience } from "./components/Experience";
import Modal from 'react-modal';
import { Leva } from 'leva';
import { SceneContext, SceneProvider } from './contexts/SceneContext';
import { PORTFOLIO_CONTENT } from './content';
import styles from './App.module.css';

Modal.setAppElement('#root');

function AppContent() {
  const { selectedPosterIndex, setSelectedPosterIndex } = useContext(SceneContext);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [collapsedSections, setCollapsedSections] = useState({
    projects: true,
    contact: true
  });

  const toggleSection = (section) => {
    setCollapsedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const closeModal = () => {
    setSelectedPosterIndex(null);
  };

  useEffect(() => {
    if (selectedPosterIndex !== null) {
      setIsModalOpen(true);
    } else {
      setIsModalOpen(false);
    }
  }, [selectedPosterIndex]);

  // Group content by category
  const contentByCategory = PORTFOLIO_CONTENT.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {});

  return (
    <>
      {process.env.NODE_ENV === 'development' && <Leva hidden/>}
      <div className={styles.container}>
        <div className={styles.leftSection}>
          <div className={styles.introText}>
            <span className={`${styles.animateText}`}>Hi I'm Fabrice,</span>
            <span className={`${styles.animateText}`}>an Interaction designer from the HfG in Schwäbisch Gmünd</span>
          </div>
          
          <div className={styles.sectionContainer}>
            {/* Projects section */}
            {contentByCategory.project && (
              <div className={styles.section}>
                <div 
                  className={`${styles.sectionTitle} ${styles.animateText} ${styles.collapsible}`}
                  onClick={() => toggleSection('projects')}
                >
                  Projects {collapsedSections.projects ? '▼' : '▲'}
                </div>
                <div className={`${styles.sectionContent} ${collapsedSections.projects ? styles.collapsed : ''}`}>
                  <div className={styles.sectionText}>
                    {contentByCategory.project.map((item, idx) => (
                      <span 
                        key={item.index}
                        className={`${styles.animateText}`}
                        style={{ cursor: 'pointer' }}
                        onClick={() => setSelectedPosterIndex(item.index)}
                      >
                        {item.title}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* About section */}
            {contentByCategory.about && contentByCategory.about.map((item) => (
              <div key={item.index} className={styles.section}>
                <div 
                  className={`${styles.sectionTitle} ${styles.animateText}`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedPosterIndex(item.index)}
                >
                  {item.title}
                </div>
              </div>
            ))}

            {/* Contact section */}
            {contentByCategory.contact && (
              <div className={styles.section}>
                <div 
                  className={`${styles.sectionTitle} ${styles.animateText} ${styles.collapsible}`}
                  onClick={() => toggleSection('contact')}
                >
                  Contact {collapsedSections.contact ? '▼' : '▲'}
                </div>
                <div className={`${styles.sectionContent} ${collapsedSections.contact ? styles.collapsed : ''}`}>
                  <div className={styles.sectionText}>
                    {contentByCategory.contact.map((item) => (
                      <span 
                        key={item.index}
                        className={`${styles.animateText}`}
                        style={{ cursor: 'pointer' }}
                        onClick={() => setSelectedPosterIndex(item.index)}
                      >
                        {item.title}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Legal section */}
            {contentByCategory.legal && contentByCategory.legal.map((item) => (
              <div key={item.index} className={styles.section}>
                <div 
                  className={`${styles.sectionTitle} ${styles.animateText}`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedPosterIndex(item.index)}
                >
                  {item.title}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.canvasContainer}>
          <Canvas 
            shadows 
            camera={{ 
              position: [5, 3, 10], 
              fov: 30,
              near: 0.1,
              far: 1000
            }}
          >
            <color attach="background" args={["#FAF9F6"]} />
            <Experience />
          </Canvas>
        </div>

        <Modal 
          isOpen={isModalOpen} 
          onRequestClose={closeModal}
          className={styles.modalContent}
          overlayClassName={styles.modalOverlay}
        >
          {selectedPosterIndex !== null && (() => {
            const selectedItem = PORTFOLIO_CONTENT.find(item => item.index === selectedPosterIndex);
            return selectedItem && selectedItem.content && (
              <div className={styles.modalInner}>
                <h2 className={styles.modalTitle}>{selectedItem.content.title}</h2>
                {selectedItem.content.image && (
                  <img 
                    src={selectedItem.content.image} 
                    alt={selectedItem.content.title}
                    className={styles.modalImage}
                  />
                )}
                <p className={styles.modalDescription}>{selectedItem.content.description}</p>
                <button className={styles.closeButton} onClick={closeModal}>Close</button>
              </div>
            );
          })()}
        </Modal>
      </div>
    </>
  );
}

function App() {
  return (
    <SceneProvider>
      <AppContent />
    </SceneProvider>
  );
}

export default App;