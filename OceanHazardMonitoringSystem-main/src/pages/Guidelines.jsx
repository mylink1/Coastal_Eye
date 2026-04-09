import React from 'react';
import '../Guidelines.css'; // Import the new CSS file
import { NavLink } from 'react-router-dom';
import { Home, Info } from 'lucide-react';

const Guidelines = () => {
  return (
    <div className="guidelines-page">
      <nav className="navbar">
            <div className="navbar-logo">
                <img src="https://i.ibb.co/SXB6ph0K/preview.png" alt="logo" />
            </div>
            
                
                <div className="navbar-links">
                    <NavLink to="/" end><Home size={18} /> Home</NavLink>
                    <NavLink to="/about"><Info size={18} /> Guidelines</NavLink>
                </div>
        </nav>
      <div className="guidelines-container">
        <div className="guidelines-card">
          <div className="guidelines-header">
            <h1 className="guidelines-title">
              Guidelines for Submitting a Hazard Report
            </h1>
            <p className="guidelines-subtitle">
              Thank you for helping us keep our communities safe. Please read these rules before you report.
            </p>
          </div>

          <div className="guidelines-content">
            {/* What to Submit Section */}
            <div className="guidelines-section is-good">
              <h2 className="section-title good-title">What to Submit</h2>
              <div className="section-items">
                <div className="section-item">
                  <span className="item-icon">✅</span>
                  <div>
                    <h3 className="item-heading">Be a Witness</h3>
                    <p className="item-text">Only report what you have seen with your own eyes. Your report should be about a current, ongoing hazard.</p>
                  </div>
                </div>
                <div className="section-item">
                  <span className="item-icon">✅</span>
                  <div>
                    <h3 className="item-heading">Show the Hazard Clearly</h3>
                    <p className="item-text">Take a clear photo or a short video that directly shows the hazard.</p>
                    <div className="item-example">
                      <p>
                        Good Examples: Water rising into streets, cars partially underwater, or unusual wave activity.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="section-item">
                  <span className="item-icon">✅</span>
                  <div>
                    <h3 className="item-heading">Be Factual</h3>
                    <p className="item-text">Describe exactly what you see, including the time and your exact location or a nearby landmark.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* What NOT to Submit Section */}
            <div className="guidelines-section is-bad">
              <h2 className="section-title bad-title">What NOT to Submit</h2>
              <div className="section-items">
                <div className="section-item">
                  <span className="item-icon">❌</span>
                  <div>
                    <h3 className="item-heading">No Old or Fake Content</h3>
                    <p className="item-text">Do not use old photos, videos from past events, or fake images downloaded from the internet. This can cause unnecessary panic and confusion.</p>
                  </div>
                </div>
                <div className="section-item">
                  <span className="item-icon">❌</span>
                  <div>
                    <h3 className="item-heading">No Irrelevant Content</h3>
                    <p className="item-text">We cannot use photos of unrelated scenery, selfies, or pictures that do not show a hazard.</p>
                  </div>
                </div>
                <div className="section-item">
                  <span className="item-icon">❌</span>
                  <div>
                    <h3 className="item-heading">No Harmful Content</h3>
                    <p className="item-text">Do not submit any violent, abusive, or explicit content. This is against the law and will be reported to the authorities.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Consequences Section */}
            <div className="guidelines-section is-bad">
              <h2 className="section-title bad-title">Consequences of Violating Rules</h2>
              <div className="consequences">
                <p className="item-text">To ensure everyone can trust the information on this platform, we take violations seriously.</p>
                <ul className="consequences-list">
                  <li><strong>Warning:</strong> First-time violations will receive a warning.</li>
                  <li><strong>Temporary Ban:</strong> Repeat violations will lead to a temporary suspension.</li>
                  <li><strong>Permanent Ban:</strong> Continued violations will result in a permanent ban.</li>
                  <li><strong>Legal Action:</strong> Illegal content will be logged against your account and reported to law enforcement.</li>
                </ul>
              </div>
            </div>
          </div>

          <p className="guidelines-footer">
            Thank you for being a responsible and vital part of our community. Your efforts help keep people safe.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Guidelines;
