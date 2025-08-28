
import React, { useState } from 'react';
import Footer from './Footer';
import './Suggest_University.css';

const SuggestUniversity = () => {
  const [selectedDegree, setSelectedDegree] = useState(null);
  const [selectedDegreeOption, setSelectedDegreeOption] = useState(null);

  const handleDegreeSelect = (degree) => {
    setSelectedDegree(degree);
    // Reset degree option when changing degree type
    setSelectedDegreeOption(null);
  };

  const handleDegreeOptionSelect = (option) => {
    setSelectedDegreeOption(option);
  };

  const handleBack = () => {
    // If we're at degree options screen, go back to main degree selection
    if (selectedDegreeOption === null) {
      setSelectedDegree(null);
    } 
    // If we're at the success screen with a degree option selected, go back to degree options
    else {
      setSelectedDegreeOption(null);
    }
  };

  // Main degree selection screen
  if (!selectedDegree) {
    return (
      <div className="suggest-university">


        {/* Hero Section */}
        <section className="suggest-hero">
          <div className="suggest-hero-background">
            <div className="suggest-hero-content">
              <h1 className="suggest-hero-title">Which degree are you interested in?</h1>
              <div className="suggest-degree-grid">
                <button className="suggest-degree-card" onClick={() => handleDegreeSelect('PG')}>
                  <span>PG Degree</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeSelect('UG')}>
                  <span>UG Degree</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeSelect('Diploma')}>
                  <span>Diploma</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeSelect('Certification')}>
                  <span>Certification</span>
                </button>
              </div>
            </div>
          </div>
    
        </section>
       <Footer />
       
      </div>
    );
  }
  
  // PG Degree options screen
  if (selectedDegree === 'PG' && selectedDegreeOption === null) {
    return (
      <div className="suggest-university">
 

        {/* PG Options Section */}
        <section className="suggest-hero">
          <div className="suggest-hero-background">
            <div className="suggest-hero-content">
              <button onClick={handleBack} className="suggest-back-btn suggest-back-btn-hero">← Back</button>
              <h1 className="suggest-hero-title">Select PG Degree Type</h1>
              <div className="suggest-degree-grid pg-options-grid">
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('MBA')}>
                  <span>MBA</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('Executive MBA')}>
                  <span>Executive MBA</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('MCA')}>
                  <span>MCA</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('M.COM')}>
                  <span>M.COM</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('MA')}>
                  <span>MA</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('M.SC')}>
                  <span>M.SC</span>
                </button>
              </div>
            </div>
          </div>
        </section>

             <Footer />
      </div>
    );
  }
  
  // UG Degree options screen
  if (selectedDegree === 'UG' && selectedDegreeOption === null) {
    return (
      <div className="suggest-university">
    

        {/* UG Options Section */}
        <section className="suggest-hero">
          <div className="suggest-hero-background">
            <div className="suggest-hero-content">
              <button onClick={handleBack} className="suggest-back-btn suggest-back-btn-hero">← Back</button>
              <h1 className="suggest-hero-title">Select UG Degree Type</h1>
              <div className="suggest-degree-grid ug-options-grid">
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('BBA')}>
                  <span>BBA</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('BCA')}>
                  <span>BCA</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('B.COM')}>
                  <span>B.COM</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('DUAL MBA')}>
                  <span>DUAL MBA</span>
                </button>
              </div>
            </div>
          </div>
        </section>

              <Footer />
      </div>
    );
  }
  
  // Diploma options screen
  if (selectedDegree === 'Diploma' && selectedDegreeOption === null) {
    return (
      <div className="suggest-university">


        {/* Diploma Options Section */}
        <section className="suggest-hero">
          <div className="suggest-hero-background">
            <div className="suggest-hero-content">
              <button onClick={handleBack} className="suggest-back-btn suggest-back-btn-hero">← Back</button>
              <h1 className="suggest-hero-title">Select Diploma Type</h1>
              <div className="suggest-degree-grid diploma-options-grid">
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('Diploma in Computer Science')}>
                  <span>Computer Science</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('Diploma in Business Administration')}>
                  <span>Business Administration</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('Diploma in Mechanical Engineering')}>
                  <span>Mechanical Engineering</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('Diploma in Civil Engineering')}>
                  <span>Civil Engineering</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('Diploma in Electrical Engineering')}>
                  <span>Electrical Engineering</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('Diploma in Hotel Management')}>
                  <span>Hotel Management</span>
                </button>
              </div>
            </div>
          </div>
        </section>

           <Footer />
      </div>
    );
  }
  
  // Certification options screen
  if (selectedDegree === 'Certification' && selectedDegreeOption === null) {
    return (
      <div className="suggest-university">
  

        {/* Certification Options Section */}
        <section className="suggest-hero">
          <div className="suggest-hero-background">
            <div className="suggest-hero-content">
              <button onClick={handleBack} className="suggest-back-btn suggest-back-btn-hero">← Back</button>
              <h1 className="suggest-hero-title">Select Certification Type</h1>
              <div className="suggest-degree-grid certification-options-grid">
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('Python for Machine Learning')}>
                  <span>Python for Machine Learning</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('Data Analysis')}>
                  <span>Data Analysis</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('Machine Learning')}>
                  <span>Machine Learning</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('Deep Learning')}>
                  <span>Deep Learning</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('Advanced Computer Vision')}>
                  <span>Advanced Computer Vision</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('Natural Language Processing')}>
                  <span>Natural Language Processing</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('Artificial Intelligence and Machine Learning')}>
                  <span>AI and Machine Learning</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('PYTHON')}>
                  <span>PYTHON</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('JAVA FULLSTACK DEVELOPER')}>
                  <span>JAVA FULLSTACK DEVELOPER</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('ARTIFICIAL INTELLIGENCE')}>
                  <span>ARTIFICIAL INTELLIGENCE</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('CLOUD COMPUTING')}>
                  <span>CLOUD COMPUTING</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('MICROSOFT AZURE')}>
                  <span>MICROSOFT AZURE</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('AZURE DATA ENGINEER')}>
                  <span>AZURE DATA ENGINEER</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('POWER BI')}>
                  <span>POWER BI</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('AWS')}>
                  <span>AWS</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('SAP')}>
                  <span>SAP</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('ORACLE')}>
                  <span>ORACLE</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('BIG DATA ANALYST')}>
                  <span>BIG DATA ANALYST</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('CYBER SECURITY')}>
                  <span>CYBER SECURITY</span>
                </button>
                <button className="suggest-degree-card" onClick={() => handleDegreeOptionSelect('ETL TESTING')}>
                  <span>ETL TESTING</span>
                </button>
              </div>
            </div>
          </div>
        </section>

             <Footer />
      </div>
    );
  }

  // Form Component
  return (
    <div className="suggest-university">


      {/* Form removed */}
      <section className="suggest-hero">
        <div className="suggest-hero-background">
          <div className="suggest-hero-content">
            <button onClick={handleBack} className="suggest-back-btn suggest-back-btn-hero">← Back</button>
            <h1 className="suggest-hero-title">Recommendations form is disabled</h1>
            <p style={{ color: '#ffffff', maxWidth: '700px', margin: '10px auto 0', textAlign: 'center' }}>
              Please go back and choose a different option.
            </p>
          </div>
        </div>
      </section>

           <Footer />
    </div>
  );
};
export default SuggestUniversity;
