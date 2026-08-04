import React from 'react';
import { Button, Card, Badge } from '@study-karnataka/ui';

export const App: React.FC = () => {
  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', minHeight: '100vh', backgroundColor: '#f8fafc', color: '#0f172a' }}>
      {/* Navigation Header */}
      <header style={{ backgroundColor: '#1e3a8a', color: '#ffffff', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: '20px', fontWeight: 'bold' }}>Study Karnataka</div>
        <div style={{ display: 'flex', gap: '16px' }}>
          <Button variant="ghost" style={{ color: '#ffffff' }}>Exams</Button>
          <Button variant="ghost" style={{ color: '#ffffff' }}>Study Plans</Button>
          <Button variant="secondary">Student Portal</Button>
        </div>
      </header>

      {/* Hero Section */}
      <main style={{ maxWidth: '1000px', margin: '48px auto', padding: '0 24px', textAlign: 'center' }}>
        <Badge label="Public Web Portal" variant="info" />
        <h1 style={{ fontSize: '42px', fontWeight: 800, margin: '16px 0 12px 0', color: '#1e3a8a' }}>
          Master Karnataka Competitive Exams
        </h1>
        <p style={{ fontSize: '18px', color: '#475569', maxWidth: '700px', margin: '0 auto 32px auto' }}>
          Targeted preparation for KPSC, KAS, PSI, FDA, SDA, and Karnataka state exams with structured study plans in English & Kannada.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', textAlign: 'left' }}>
          <Card title="Structured Study Plans" subtitle="Clear roadmap for exam completion">
            Detailed daily targets tailored for Karnataka competitive exams.
          </Card>
          <Card title="MCQ Test Series" subtitle="Comprehensive question bank">
            High-yield questions with detailed explanations and instant analytics.
          </Card>
          <Card title="Karnataka Current Affairs" subtitle="Daily & Monthly updates">
            Coverage of state, national, and international events in English and Kannada.
          </Card>
        </div>
      </main>

      <footer style={{ borderTop: '1px solid #e2e8f0', textAlign: 'center', padding: '24px', color: '#64748b', fontSize: '14px' }}>
        © 2026 Study Karnataka Platform. All rights reserved.
      </footer>
    </div>
  );
};

export default App;
