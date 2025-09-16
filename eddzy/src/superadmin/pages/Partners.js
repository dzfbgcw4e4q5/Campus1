import React, { useState, useEffect } from 'react';
import { Card, Button, Table, Spinner, Alert, Modal, Form } from 'react-bootstrap';
import { FaEnvelope, FaCopy, FaExternalLinkAlt } from 'react-icons/fa';
import { BASE_URL } from '../../config';

const Partners = () => {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [referralLink, setReferralLink] = useState('');
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [email, setEmail] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);

  useEffect(() => {
    fetchPartners();
  }, []);

  const fetchPartners = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/api/partners`);
      const data = await response.json();
      if (data.success) {
        setPartners(data.partners);
      } else {
        setError(data.message || 'Failed to fetch partners');
      }
    } catch (err) {
      setError('An error occurred while fetching partners');
    } finally {
      setLoading(false);
    }
  };

  const sendReferralEmail = async (e) => {
    e.preventDefault();
    if (!email) return;
    
    setEmailLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/api/partners/send-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email })
      });
      const data = await response.json();
      if (data.success) {
        setReferralLink(data.registrationLink);
        setShowEmailModal(false);
        setShowLinkModal(true);
        setCopied(false);
        setEmail('');
      } else {
        setError(data.message || 'Failed to send referral email');
      }
    } catch (err) {
      setError('An error occurred while sending referral email');
    } finally {
      setEmailLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3>Partners</h3>
        <Button variant="primary" onClick={() => setShowEmailModal(true)}>
          <FaEnvelope className="me-2" /> Add Partner
        </Button>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {loading ? (
        <div className="text-center">
          <Spinner animation="border" />
        </div>
      ) : (
        <Card>
          <Card.Body>
            <Table responsive striped bordered hover>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Referral ID</th>
                  <th>Registered At</th>
                </tr>
              </thead>
              <tbody>
                {partners.map((partner) => (
                  <tr key={partner.id}>
                    <td>{partner.id}</td>
                    <td>{partner.name}</td>
                    <td>{partner.email}</td>
                    <td>{partner.phone}</td>
                    <td>{partner.referral_id}</td>
                    <td>{new Date(partner.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
            {partners.length === 0 && (
              <p className="text-center text-muted">No partners found.</p>
            )}
          </Card.Body>
        </Card>
      )}

      {/* Email Modal */}
      <Modal show={showEmailModal} onHide={() => setShowEmailModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Send Referral Email</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={sendReferralEmail}>
            <Form.Group className="mb-3">
              <Form.Label>Partner Email</Form.Label>
              <Form.Control
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter partner's email address"
                required
              />
            </Form.Group>
            <div className="d-flex justify-content-end">
              <Button variant="secondary" className="me-2" onClick={() => setShowEmailModal(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={emailLoading}>
                {emailLoading ? (
                  <>
                    <Spinner as="span" animation="border" size="sm" className="me-2" />
                    Sending...
                  </>
                ) : (
                  'Generate & Send'
                )}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      {/* Referral Link Modal */}
      <Modal show={showLinkModal} onHide={() => setShowLinkModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Referral Link Sent</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>The referral link has been sent to the partner's email. You can also copy it here:</p>
          <div className="d-flex align-items-center">
            <Form.Control
              type="text"
              value={referralLink}
              readOnly
              className="me-2"
            />
            <Button variant="outline-secondary" onClick={copyToClipboard}>
              {copied ? 'Copied!' : <FaCopy />}
            </Button>
            <Button
              variant="outline-primary"
              href={referralLink}
              target="_blank"
              className="ms-2"
            >
              <FaExternalLinkAlt />
            </Button>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowLinkModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Partners;