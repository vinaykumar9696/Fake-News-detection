import React, { useState } from 'react';
import { FaPaperPlane, FaUser, FaEnvelope, FaPen, FaMapMarkerAlt, FaPhoneAlt, FaEnvelopeOpen } from 'react-icons/fa';
import { toast } from 'react-toastify';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validations
    if (!formData.name.trim() || !formData.email.trim() || !formData.subject.trim() || !formData.message.trim()) {
      toast.error("Please fill in all form fields.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setIsSubmitting(true);
    
    // Simulate submission
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success("Thank you! Your message has been sent to our verification support team.");
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: ''
      });
    }, 1200);
  };

  return (
    <div className="fade-in text-start">
      <div className="card glass-panel p-4 p-md-5 mb-4" style={{ background: 'var(--card-bg)' }}>
        <div className="row g-5">
          {/* Contact Details Left */}
          <div className="col-lg-5">
            <h3 className="fw-black mb-3 text-primary" style={{ fontFamily: 'Outfit' }}>Get in Touch</h3>
            <p className="text-muted mb-4" style={{ lineHeight: 1.6 }}>
              Have questions about our machine learning classifiers, dataset sources, or API integrations? Send us a message and our engineering team will get back to you shortly.
            </p>

            <div className="d-flex flex-column gap-4">
              <div className="d-flex align-items-center gap-3">
                <div className="bg-primary bg-opacity-10 text-primary p-3 rounded-circle d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                  <FaMapMarkerAlt className="fs-5" />
                </div>
                <div>
                  <h6 className="mb-0 fw-bold" style={{ color: 'var(--text-color)' }}>Developer Headquarters</h6>
                  <span className="small text-muted">A-15 Workspace, Tech Hub District, IN</span>
                </div>
              </div>

              <div className="d-flex align-items-center gap-3">
                <div className="bg-primary bg-opacity-10 text-primary p-3 rounded-circle d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                  <FaPhoneAlt className="fs-5" />
                </div>
                <div>
                  <h6 className="mb-0 fw-bold" style={{ color: 'var(--text-color)' }}>Direct Contact</h6>
                  <span className="small text-muted">+91 (555) 998-3844</span>
                </div>
              </div>

              <div className="d-flex align-items-center gap-3">
                <div className="bg-primary bg-opacity-10 text-primary p-3 rounded-circle d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                  <FaEnvelopeOpen className="fs-5" />
                </div>
                <div>
                  <h6 className="mb-0 fw-bold" style={{ color: 'var(--text-color)' }}>Support Email</h6>
                  <span className="small text-muted">ashok.kumar@verifact.org</span>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form Right */}
          <div className="col-lg-7">
            <h4 className="fw-bold mb-4" style={{ color: 'var(--text-color)', fontFamily: 'Outfit' }}>Send a Message</h4>
            
            <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small font-weight-600" style={{ color: 'var(--text-color)' }}>Your Name</label>
                  <div className="input-group">
                    <span className="input-group-text bg-transparent border-end-0 text-muted"><FaUser /></span>
                    <input 
                      type="text" 
                      name="name" 
                      value={formData.name} 
                      onChange={handleChange}
                      placeholder="John Doe"
                      className="form-control border-start-0 rounded-end-3"
                      style={{ color: 'var(--text-color)', background: 'rgba(var(--primary-rgb), 0.01)' }}
                      disabled={isSubmitting}
                    />
                  </div>
                </div>

                <div className="col-md-6">
                  <label className="form-label small font-weight-600" style={{ color: 'var(--text-color)' }}>Email Address</label>
                  <div className="input-group">
                    <span className="input-group-text bg-transparent border-end-0 text-muted"><FaEnvelope /></span>
                    <input 
                      type="email" 
                      name="email" 
                      value={formData.email} 
                      onChange={handleChange}
                      placeholder="john@example.com"
                      className="form-control border-start-0 rounded-end-3"
                      style={{ color: 'var(--text-color)', background: 'rgba(var(--primary-rgb), 0.01)' }}
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="form-label small font-weight-600" style={{ color: 'var(--text-color)' }}>Subject</label>
                <div className="input-group">
                  <span className="input-group-text bg-transparent border-end-0 text-muted"><FaPen /></span>
                  <input 
                    type="text" 
                    name="subject" 
                    value={formData.subject} 
                    onChange={handleChange}
                    placeholder="API Integration Inquiry"
                    className="form-control border-start-0 rounded-end-3"
                    style={{ color: 'var(--text-color)', background: 'rgba(var(--primary-rgb), 0.01)' }}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div>
                <label className="form-label small font-weight-600" style={{ color: 'var(--text-color)' }}>Message Content</label>
                <textarea 
                  name="message" 
                  value={formData.message} 
                  onChange={handleChange}
                  placeholder="How can we assist you?"
                  className="form-control rounded-3"
                  rows={5}
                  style={{ color: 'var(--text-color)', background: 'rgba(var(--primary-rgb), 0.01)', resize: 'vertical' }}
                  disabled={isSubmitting}
                />
              </div>

              <div className="text-end mt-2">
                <button 
                  type="submit" 
                  className="btn btn-primary btn-gradient rounded-pill px-4 py-2 font-weight-600 d-flex align-items-center gap-2 ms-auto"
                  disabled={isSubmitting}
                >
                  <FaPaperPlane />
                  <span>{isSubmitting ? "Sending..." : "Send Message"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
