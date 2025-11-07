import React from 'react';
import { Brain, Trophy, Clock, Smartphone } from 'lucide-react';
import './LandingPage.css';

const Features = () => {
  const features = [
    {
      icon: <Brain size={40} />,
      title: 'AI Opponents',
      description: 'Practice against intelligent AI with adjustable difficulty levels'
    },
    {
      icon: <Trophy size={40} />,
      title: 'ELO Rating System',
      description: 'Track your progress with our comprehensive rating system'
    },
    {
      icon: <Clock size={40} />,
      title: 'Multiple Time Controls',
      description: 'Play Blitz, Rapid, or Classical games based on your preference'
    },
    {
      icon: <Smartphone size={40} />,
      title: 'Responsive Design',
      description: 'Play seamlessly on desktop, tablet, or mobile devices'
    }
  ];

  return (
    <section className="features-section">
      <div className="container">
        <h2 className="section-title">Why Choose ChessMaster?</h2>
        <p className="section-subtitle">
          The ultimate platform for chess enthusiasts of all skill levels
        </p>

        <div className="features-grid">
          {features.map((feature, index) => (
            <div key={index} className="feature-card">
              <div className="feature-icon">{feature.icon}</div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-description">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;