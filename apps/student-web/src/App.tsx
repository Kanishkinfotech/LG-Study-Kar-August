import React, { useState } from 'react';
import { PreparationLanguage } from '@study-karnataka/shared-types';
import { validateLanguageUpdate } from '@study-karnataka/validation';
import { Button, Card, Badge } from '@study-karnataka/ui';

export const App: React.FC = () => {
  const [prepLanguage, setPrepLanguage] = useState<PreparationLanguage>(PreparationLanguage.KANNADA);
  const [isLocked, setIsLocked] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const handleLanguageChange = (newLang: PreparationLanguage) => {
    const check = validateLanguageUpdate(prepLanguage, newLang, isLocked);
    if (!check.allowed) {
      setNotice(check.reason || 'Language locked.');
      return;
    }
    setPrepLanguage(newLang);
    setNotice(`Preparation language updated to ${newLang === PreparationLanguage.KANNADA ? 'Kannada (ಕನ್ನಡ)' : 'English'}.`);
  };

  const handleLockStudyPlan = () => {
    setIsLocked(true);
    setNotice('Study plan initiated! Preparation language is now locked and cannot be changed.');
  };

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', minHeight: '100vh', backgroundColor: '#f1f5f9', color: '#0f172a' }}>
      <header style={{ backgroundColor: '#0f766e', color: '#ffffff', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: '20px', fontWeight: 'bold' }}>Study Karnataka — Student Portal</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span>Language: {prepLanguage === PreparationLanguage.KANNADA ? 'ಕನ್ನಡ (Kannada)' : 'English'}</span>
          <Badge label={isLocked ? 'Locked' : 'Unlocked'} variant={isLocked ? 'warning' : 'success'} />
        </div>
      </header>

      <main style={{ maxWidth: '800px', margin: '40px auto', padding: '0 20px' }}>
        <Card
          title="Preparation Language Architecture"
          subtitle="Language preference is selected during onboarding and locked once the study plan begins."
        >
          <div style={{ marginBottom: '24px' }}>
            <p style={{ fontSize: '14px', color: '#475569', marginBottom: '12px' }}>
              Current Preparation Language: <strong>{prepLanguage === PreparationLanguage.KANNADA ? 'Kannada (ಕನ್ನಡ)' : 'English'}</strong>
            </p>
            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
              <Button
                variant={prepLanguage === PreparationLanguage.KANNADA ? 'primary' : 'outline'}
                onClick={() => handleLanguageChange(PreparationLanguage.KANNADA)}
                disabled={isLocked}
              >
                Kannada (ಕನ್ನಡ)
              </Button>
              <Button
                variant={prepLanguage === PreparationLanguage.ENGLISH ? 'primary' : 'outline'}
                onClick={() => handleLanguageChange(PreparationLanguage.ENGLISH)}
                disabled={isLocked}
              >
                English
              </Button>
            </div>
            {!isLocked ? (
              <Button variant="secondary" onClick={handleLockStudyPlan}>
                Lock Preparation Language & Start Study Plan
              </Button>
            ) : (
              <div style={{ padding: '12px', backgroundColor: '#fef3c7', borderRadius: '6px', color: '#92400e', fontSize: '14px' }}>
                🔒 Language is locked for active study plan.
              </div>
            )}
          </div>

          {notice && (
            <div style={{ padding: '12px', backgroundColor: '#e0f2fe', borderRadius: '6px', color: '#0369a1', fontSize: '14px' }}>
              {notice}
            </div>
          )}
        </Card>
      </main>
    </div>
  );
};

export default App;
