import React, { useState, useEffect } from 'react';
import { Card, Button, Table, Spinner, Alert, Modal, Form, Tabs, Tab, FormControl, InputGroup, Dropdown, ListGroup, Badge } from 'react-bootstrap';
import { FaEnvelope, FaCopy, FaExternalLinkAlt, FaEdit, FaPlus, FaTrash, FaSearch } from 'react-icons/fa';
import { BASE_URL } from '../../config';

const Partners = () => {
  const [partners, setPartners] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [referralLink, setReferralLink] = useState('');
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [email, setEmail] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [editingPartner, setEditingPartner] = useState({});
  const [editingPayment, setEditingPayment] = useState({});
  const [activeTab, setActiveTab] = useState('partners');
  const [isEditingPayment, setIsEditingPayment] = useState(false);
  const [partnerSearch, setPartnerSearch] = useState('');
  const [filteredPartners, setFilteredPartners] = useState([]);
  const [selectedPartner, setSelectedPartner] = useState(null);
  const [showPartnerDropdown, setShowPartnerDropdown] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState({}); // Track status updates for each partner

  // Payment form state
  const [paymentForm, setPaymentForm] = useState({
    transactionId: '',
    accountName: '',
    month: '',
    method: 'UPI',
    amount: '',
    status: 'Pending',
    date: new Date().toISOString().split('T')[0], // YYYY-MM-DD format
    partnerId: '',
    partnerEmail: '',
    partnerReferralId: ''
  });

  // Function to get auth token
  const getAuthToken = () => {
    return localStorage.getItem('adminToken');
  };

  useEffect(() => {
    fetchPartners();
    fetchPayments();
  }, []);

  useEffect(() => {
    // Filter partners based on search term
    if (partnerSearch) {
      const filtered = partners.filter(partner => 
        partner.name.toLowerCase().includes(partnerSearch.toLowerCase()) ||
        partner.email.toLowerCase().includes(partnerSearch.toLowerCase()) ||
        partner.referral_id.toLowerCase().includes(partnerSearch.toLowerCase())
      );
      setFilteredPartners(filtered);
    } else {
      setFilteredPartners(partners);
    }
  }, [partnerSearch, partners]);

  const fetchPartners = async () => {
    setLoading(true);
    try {
      const token = getAuthToken();
      const response = await fetch(`${BASE_URL}/api/partners`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setPartners(data.partners);
        setFilteredPartners(data.partners);
        // Initialize updating status for each partner
        const initialUpdatingStatus = {};
        data.partners.forEach(partner => {
          initialUpdatingStatus[partner.id] = false;
        });
        setUpdatingStatus(initialUpdatingStatus);
      } else {
        setError(data.message || 'Failed to fetch partners');
      }
    } catch (err) {
      setError('An error occurred while fetching partners');
    } finally {
      setLoading(false);
    }
  };

  const fetchPayments = async () => {
    try {
      const token = getAuthToken();
      const response = await fetch(`${BASE_URL}/api/partners/payments`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setPayments(data.payments);
      } else {
        setError(data.message || 'Failed to fetch payments');
      }
    } catch (err) {
      setError('An error occurred while fetching payments');
    }
  };

  const sendReferralEmail = async (e) => {
    e.preventDefault();
    if (!email) return;
    
    setEmailLoading(true);
    try {
      const token = getAuthToken();
      const response = await fetch(`${BASE_URL}/api/partners/send-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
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
      const token = getAuthToken();
      const response = await fetch(`${BASE_URL}/api/partners/${editingPartner.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editingPartner)
      });
      
      const data = await response.json();
      
      if (data.success) {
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

  // Handle status change
  const handleStatusChange = async (partnerId, newStatus) => {
    setUpdatingStatus(prev => ({ ...prev, [partnerId]: true }));
    
    try {
      const token = getAuthToken();
      const response = await fetch(`${BASE_URL}/api/partners/${partnerId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Update partner status in local state
        setPartners(partners.map(p => 
          p.id === partnerId ? { ...p, status: newStatus } : p
        ));
      } else {
        setError(data.message || 'Failed to update partner status');
      }
    } catch (err) {
      setError('An error occurred while updating partner status');
    } finally {
      setUpdatingStatus(prev => ({ ...prev, [partnerId]: false }));
    }
  };

  // Payment form handlers
  const handlePaymentInputChange = (e) => {
    const { name, value } = e.target;
    setPaymentForm({
      ...paymentForm,
      [name]: value
    });
  };

  const resetPaymentForm = () => {
    setPaymentForm({
      transactionId: '',
      accountName: '',
      month: '',
      method: 'UPI',
      amount: '',
      status: 'Pending',
      date: new Date().toISOString().split('T')[0],
      partnerId: '',
      partnerEmail: '',
      partnerReferralId: ''
    });
    setSelectedPartner(null);
    setIsEditingPayment(false);
  };

  const handleAddPayment = () => {
    resetPaymentForm();
    setShowPaymentModal(true);
  };

  const handleEditPayment = (payment) => {
    setEditingPayment(payment);
    setPaymentForm({
      transactionId: payment.transaction_id,
      accountName: payment.account_name,
      month: payment.month,
      method: payment.method,
      amount: payment.amount,
      status: payment.status,
      date: payment.date,
      partnerId: payment.partner_id,
      partnerEmail: payment.partner_email,
      partnerReferralId: payment.partner_referral_id
    });
    
    // Set selected partner if partner_id exists
    if (payment.partner_id) {
      const partner = partners.find(p => p.id === payment.partner_id);
      setSelectedPartner(partner);
    } else {
      setSelectedPartner(null);
    }
    
    setIsEditingPayment(true);
    setShowPaymentModal(true);
  };

  const handleDeletePayment = async (paymentId) => {
    if (window.confirm('Are you sure you want to delete this payment?')) {
      try {
        const token = getAuthToken();
        const response = await fetch(`${BASE_URL}/api/partners/payments/${paymentId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        const data = await response.json();
        
        if (data.success) {
          setPayments(payments.filter(p => p.id !== paymentId));
        } else {
          setError(data.message || 'Failed to delete payment');
        }
      } catch (err) {
        setError('An error occurred while deleting payment');
      }
    }
  };

  const handlePartnerSelect = (partner) => {
    setSelectedPartner(partner);
    setPaymentForm({
      ...paymentForm,
      partnerId: partner.id,
      partnerEmail: partner.email,
      partnerReferralId: partner.referral_id
    });
    setPartnerSearch('');
    setShowPartnerDropdown(false);
  };

  const savePayment = async (e) => {
    e.preventDefault();
    setPaymentLoading(true);
    
    try {
      const token = getAuthToken();
      const url = isEditingPayment 
        ? `${BASE_URL}/api/partners/payments/${editingPayment.id}`
        : `${BASE_URL}/api/partners/payments`;
      
      const method = isEditingPayment ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          transactionId: paymentForm.transactionId,
          accountName: paymentForm.accountName,
          month: paymentForm.month,
          method: paymentForm.method,
          amount: paymentForm.amount,
          status: paymentForm.status,
          date: paymentForm.date,
          partnerId: paymentForm.partnerId,
          partnerEmail: paymentForm.partnerEmail,
          partnerReferralId: paymentForm.partnerReferralId
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        if (isEditingPayment) {
          // Update the payment in the local state
          setPayments(payments.map(p => 
            p.id === editingPayment.id ? { 
              ...p, 
              transaction_id: paymentForm.transactionId,
              account_name: paymentForm.accountName,
              month: paymentForm.month,
              method: paymentForm.method,
              amount: paymentForm.amount,
              status: paymentForm.status,
              date: paymentForm.date,
              partner_id: paymentForm.partnerId,
              partner_email: paymentForm.partnerEmail,
              partner_referral_id: paymentForm.partnerReferralId
            } : p
          ));
        } else {
          // Add the new payment to the local state
          setPayments([{
            id: data.paymentId,
            transaction_id: paymentForm.transactionId,
            account_name: paymentForm.accountName,
            month: paymentForm.month,
            method: paymentForm.method,
            amount: paymentForm.amount,
            status: paymentForm.status,
            date: paymentForm.date,
            partner_id: paymentForm.partnerId,
            partner_email: paymentForm.partnerEmail,
            partner_referral_id: paymentForm.partnerReferralId,
            partner_name: selectedPartner ? selectedPartner.name : '',
            created_at: new Date().toISOString()
          }, ...payments]);
        }
        
        setShowPaymentModal(false);
        resetPaymentForm();
      } else {
        setError(data.message || `Failed to ${isEditingPayment ? 'update' : 'add'} payment`);
      }
    } catch (err) {
      setError(`An error occurred while ${isEditingPayment ? 'updating' : 'adding'} payment`);
    } finally {
      setPaymentLoading(false);
    }
  };

  // Function to get status badge color
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Active':
        return <Badge bg="success">Active</Badge>;
      case 'Hold':
        return <Badge bg="warning">Hold</Badge>;
      case 'Blocked':
        return <Badge bg="danger">Blocked</Badge>;
      default:
        return <Badge bg="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3>Partners Management</h3>
        {activeTab === 'partners' && (
          <Button variant="primary" onClick={() => setShowEmailModal(true)}>
            <FaEnvelope className="me-2" /> Add Partner
          </Button>
        )}
        {activeTab === 'payments' && (
          <Button variant="primary" onClick={handleAddPayment}>
            <FaPlus className="me-2" /> Add Payment
          </Button>
        )}
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k)} className="mb-4">
        <Tab eventKey="partners" title="Partners">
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
                      <th>Status</th>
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
                        <td>
                          {updatingStatus[partner.id] ? (
                            <Spinner animation="border" size="sm" />
                          ) : (
                            <Form.Select
                              size="sm"
                              value={partner.status || 'Active'}
                              onChange={(e) => handleStatusChange(partner.id, e.target.value)}
                              style={{ width: '100px' }}
                            >
                              <option value="Active">Active</option>
                              <option value="Hold">Hold</option>
                              <option value="Blocked">Blocked</option>
                            </Form.Select>
                          )}
                        </td>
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
        </Tab>
        
        <Tab eventKey="payments" title="Payments">
          <Card>
            <Card.Body>
              <Table responsive striped bordered hover>
                <thead>
                  <tr>
                    <th>Transaction ID</th>
                    <th>Partner</th>
                    <th>Partner Email</th>
                    <th>Partner Ref ID</th>
                    <th>Month</th>
                    <th>Method</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment.id}>
                      <td>{payment.transaction_id}</td>
                      <td>{payment.partner_name || 'N/A'}</td>
                      <td>{payment.partner_email || 'N/A'}</td>
                      <td>{payment.partner_referral_id || 'N/A'}</td>
                      <td>{payment.month}</td>
                      <td>{payment.method}</td>
                      <td>₹{payment.amount}</td>
                      <td>
                        <span className={`badge bg-${payment.status === 'Completed' ? 'success' : payment.status === 'Pending' ? 'warning' : 'danger'}`}>
                          {payment.status}
                        </span>
                      </td>
                      <td>{new Date(payment.date).toLocaleDateString()}</td>
                      <td>
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          className="me-2"
                          onClick={() => handleEditPayment(payment)}
                        >
                          <FaEdit />
                        </Button>
                        <Button 
                          variant="outline-danger" 
                          size="sm"
                          onClick={() => handleDeletePayment(payment.id)}
                        >
                          <FaTrash />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              {payments.length === 0 && (
                <p className="text-center text-muted">No payments found.</p>
              )}
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>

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
            {/* Existing partner edit form fields */}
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

      {/* Payment Modal */}
      <Modal show={showPaymentModal} onHide={() => setShowPaymentModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{isEditingPayment ? 'Edit Payment' : 'Add Payment'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={savePayment}>
            {/* Partner Selection with Dropdown */}
            <Form.Group className="mb-3">
              <Form.Label>Select Partner</Form.Label>
              <Dropdown show={showPartnerDropdown} onToggle={(isOpen) => setShowPartnerDropdown(isOpen)}>
                <Dropdown.Toggle variant="outline-secondary" className="w-100 text-start">
                  {selectedPartner ? selectedPartner.name : 'Select a partner'}
                </Dropdown.Toggle>
                <Dropdown.Menu className="w-100 p-0" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                  <div className="p-2 border-bottom">
                    <FormControl
                      placeholder="Search partner by name, email, or referral ID"
                      value={partnerSearch}
                      onChange={(e) => setPartnerSearch(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                  {filteredPartners.length > 0 ? (
                    filteredPartners.map(partner => (
                      <Dropdown.Item 
                        key={partner.id} 
                        onClick={() => handlePartnerSelect(partner)}
                        active={selectedPartner && selectedPartner.id === partner.id}
                      >
                        <div className="d-flex justify-content-between">
                          <div>
                            <strong>{partner.name}</strong>
                            <div className="text-muted small">{partner.email}</div>
                          </div>
                          <div className="text-muted small">{partner.referral_id}</div>
                        </div>
                      </Dropdown.Item>
                    ))
                  ) : (
                    <Dropdown.Item disabled>No partners found</Dropdown.Item>
                  )}
                </Dropdown.Menu>
              </Dropdown>
              
              {selectedPartner && (
                <div className="selected-partner mt-2 p-2 bg-light rounded">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <strong>{selectedPartner.name}</strong>
                      <div className="text-muted small">{selectedPartner.email}</div>
                    </div>
                    <Button 
                      variant="outline-secondary" 
                      size="sm"
                      onClick={() => {
                        setSelectedPartner(null);
                        setPaymentForm({
                          ...paymentForm,
                          partnerId: '',
                          partnerEmail: '',
                          partnerReferralId: ''
                        });
                      }}
                    >
                      Clear
                    </Button>
                  </div>
                </div>
              )}
            </Form.Group>
            
            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Transaction ID</Form.Label>
                  <Form.Control
                    type="text"
                    name="transactionId"
                    value={paymentForm.transactionId}
                    onChange={handlePaymentInputChange}
                    required
                  />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Account Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="accountName"
                    value={paymentForm.accountName}
                    onChange={handlePaymentInputChange}
                    required
                  />
                </Form.Group>
              </div>
            </div>
            
            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Month</Form.Label>
                  <Form.Control
                    type="text"
                    name="month"
                    value={paymentForm.month}
                    onChange={handlePaymentInputChange}
                    placeholder="e.g., January 2023"
                    required
                  />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Payment Method</Form.Label>
                  <Form.Select
                    name="method"
                    value={paymentForm.method}
                    onChange={handlePaymentInputChange}
                    required
                  >
                    <option value="UPI">UPI</option>
                    <option value="NEFT">NEFT</option>
                    <option value="IMPS">IMPS</option>
                    <option value="Card">Card</option>
                  </Form.Select>
                </Form.Group>
              </div>
            </div>
            
            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Amount (₹)</Form.Label>
                  <Form.Control
                    type="number"
                    name="amount"
                    value={paymentForm.amount}
                    onChange={handlePaymentInputChange}
                    min="0"
                    step="0.01"
                    required
                  />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Status</Form.Label>
                  <Form.Select
                    name="status"
                    value={paymentForm.status}
                    onChange={handlePaymentInputChange}
                    required
                  >
                    <option value="Pending">Pending</option>
                    <option value="Completed">Completed</option>
                    <option value="Failed">Failed</option>
                  </Form.Select>
                </Form.Group>
              </div>
            </div>
            
            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="date"
                    value={paymentForm.date}
                    onChange={handlePaymentInputChange}
                    required
                  />
                </Form.Group>
              </div>
            </div>
            
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowPaymentModal(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={paymentLoading}>
                {paymentLoading ? (
                  <>
                    <Spinner as="span" animation="border" size="sm" className="me-2" />
                    {isEditingPayment ? 'Updating...' : 'Adding...'}
                  </>
                ) : (
                  isEditingPayment ? 'Update Payment' : 'Add Payment'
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