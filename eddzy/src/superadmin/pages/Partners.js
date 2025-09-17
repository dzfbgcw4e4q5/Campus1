import React, { useState, useEffect } from 'react';
import { Card, Button, Table, Spinner, Alert, Modal, Form } from 'react-bootstrap';
import { FaEnvelope, FaCopy, FaExternalLinkAlt, FaEdit } from 'react-icons/fa';
import { BASE_URL } from '../../config';

const Partners = () => {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [referralLink, setReferralLink] = useState('');
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [email, setEmail] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [editingPartner, setEditingPartner] = useState({});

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

  const handleEditClick = (partner) => {
    setEditingPartner(partner);
    setShowEditModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditingPartner({
      ...editingPartner,
      [name]: value
    });
  };

  const updatePartner = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    
    try {
      const response = await fetch(`${BASE_URL}/api/partners/${editingPartner.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(editingPartner)
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Update the partner in the local state
        setPartners(partners.map(p => 
          p.id === editingPartner.id ? editingPartner : p
        ));
        setShowEditModal(false);
      } else {
        setError(data.message || 'Failed to update partner');
      }
    } catch (err) {
      setError('An error occurred while updating partner');
    } finally {
      setEditLoading(false);
    }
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
                  <th>Actions</th>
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
                    <td>
                      <Button 
                        variant="outline-primary" 
                        size="sm"
                        onClick={() => handleEditClick(partner)}
                      >
                        <FaEdit /> Edit
                      </Button>
                    </td>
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

      {/* Edit Partner Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Edit Partner</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={updatePartner}>
            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={editingPartner.name || ''}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={editingPartner.email || ''}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </div>
            </div>
            
            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Phone</Form.Label>
                  <Form.Control
                    type="text"
                    name="phone"
                    value={editingPartner.phone || ''}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Referral ID</Form.Label>
                  <Form.Control
                    type="text"
                    name="referral_id"
                    value={editingPartner.referral_id || ''}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </div>
            </div>
            
            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Company Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="company_name"
                    value={editingPartner.company_name || ''}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Company Type</Form.Label>
                  <Form.Control
                    type="text"
                    name="company_type"
                    value={editingPartner.company_type || ''}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </div>
            </div>
            
            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Contact Person</Form.Label>
                  <Form.Control
                    type="text"
                    name="contact_person"
                    value={editingPartner.contact_person || ''}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Contact Mobile</Form.Label>
                  <Form.Control
                    type="text"
                    name="contact_mobile"
                    value={editingPartner.contact_mobile || ''}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </div>
            </div>
            
            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Registered Office</Form.Label>
                  <Form.Control
                    type="text"
                    name="registered_office"
                    value={editingPartner.registered_office || ''}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Branch Office</Form.Label>
                  <Form.Control
                    type="text"
                    name="branch_office"
                    value={editingPartner.branch_office || ''}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </div>
            </div>
            
            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Commission (%)</Form.Label>
                  <Form.Control
                    type="number"
                    name="commission"
                    value={editingPartner.commission || ''}
                    onChange={handleInputChange}
                    min="0"
                    max="100"
                    step="0.1"
                  />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Partner Reference Number</Form.Label>
                  <Form.Control
                    type="text"
                    name="partner_reference_number"
                    value={editingPartner.partner_reference_number || ''}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </div>
            </div>
            
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowEditModal(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={editLoading}>
                {editLoading ? (
                  <>
                    <Spinner as="span" animation="border" size="sm" className="me-2" />
                    Updating...
                  </>
                ) : (
                  'Save Changes'
                )}
              </Button>
            </Modal.Footer>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default Partners;