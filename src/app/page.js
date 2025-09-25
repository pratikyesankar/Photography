'use client';
import React, { useState, useEffect, useRef } from 'react';

let SignatureCanvas = null;

const App = () => {
  const [currentPage, setCurrentPage] = useState('login');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [contracts, setContracts] = useState([]);
  const [currentContract, setCurrentContract] = useState(null);
  const [clientName, setClientName] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventVenue, setEventVenue] = useState('');
  const [servicePackage, setServicePackage] = useState('');
  const [contractContent, setContractContent] = useState('');
  const [signatureMode, setSignatureMode] = useState('none'); 
  const [typedSignature, setTypedSignature] = useState('');
  const [signedDate, setSignedDate] = useState(null);
  const signatureRef = useRef(null);
  const [isSignatureScriptLoaded, setIsSignatureScriptLoaded] = useState(false);

  
  const VENDORS = {
    'photographer@test.com': { password: 'password123', type: 'photographer' },
    'caterer@test.com': { password: 'password123', type: 'caterer' },
    'florist@test.com': { password: 'password123', type: 'florist' },
  };

  useEffect(() => {
   
    const savedContracts = localStorage.getItem('contracts');
    if (savedContracts) {
      setContracts(JSON.parse(savedContracts));
    }

     
    if (typeof window.SignatureCanvas !== 'undefined') {
      SignatureCanvas = window.SignatureCanvas.default;
      setIsSignatureScriptLoaded(true);
    }
  }, []);

  useEffect(() => {
    
    localStorage.setItem('contracts', JSON.stringify(contracts));
  }, [contracts]);

  const handleLogin = (email, password) => {
    const vendor = VENDORS[email];
    if (vendor && vendor.password === password) {
      setIsLoggedIn(true);
      setUser(vendor);
      setCurrentPage('dashboard');
    } else {
     
      alert('Invalid credentials');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUser(null);
    setCurrentPage('login');
  };

  const handleCreateNewContract = () => {
    setCurrentContract(null);
    setClientName('');
    setEventDate('');
    setEventVenue('');
    setServicePackage('');
    setContractContent('');
    setSignatureMode('none');
    setTypedSignature('');
    setSignedDate(null);
    setCurrentPage('contract');
  };

  const handleEditContract = (contractId) => {
    const contract = contracts.find((c) => c.id === contractId);
    if (contract) {
      setCurrentContract(contract);
      setClientName(contract.clientName);
      setEventDate(contract.eventDate);
      setEventVenue(contract.eventVenue);
      setServicePackage(contract.servicePackage);
      setContractContent(contract.contractContent);
      setSignatureMode(contract.signatureData?.type || 'none');
      setTypedSignature(contract.signatureData?.text || '');
      setSignedDate(contract.signatureData?.date || null);
      setCurrentPage('contract');
    }
  };

  const handleSaveContract = () => {
    const newContract = {
      id: currentContract ? currentContract.id : Date.now(),
      vendorType: user.type,
      clientName,
      eventDate,
      eventVenue,
      servicePackage,
      contractContent,
      signatureData: currentContract?.signatureData || null,
    };
    if (currentContract) {
      setContracts(contracts.map((c) => (c.id === newContract.id ? newContract : c)));
    } else {
      setContracts([...contracts, newContract]);
    }
    setCurrentPage('dashboard');
  };

  const handleSignContract = () => {
    let signatureData;
    if (signatureMode === 'draw' && signatureRef.current && isSignatureScriptLoaded) {
      signatureData = {
        type: 'draw',
        dataUrl: signatureRef.current.getTrimmedCanvas().toDataURL('image/png'),
        date: new Date().toISOString(),
      };
    } else if (signatureMode === 'text' && typedSignature) {
      signatureData = {
        type: 'text',
        text: typedSignature,
        date: new Date().toISOString(),
      };
    }

    if (signatureData) {
      const updatedContract = {
        ...currentContract,
        contractContent,  
        signatureData,
      };

      if (currentContract) {
        setContracts(contracts.map((c) => (c.id === updatedContract.id ? updatedContract : c)));
      } else {
        const newContract = {
          id: Date.now(),
          vendorType: user.type,
          clientName,
          eventDate,
          eventVenue,
          servicePackage,
          contractContent,
          signatureData,
        };
        setContracts([...contracts, newContract]);
      }

      setSignedDate(signatureData.date);
       
      setCurrentPage('dashboard');
    } else {
      alert('Please provide a signature.');
    }
  };

  const generateAIContent = () => {
    let content = '';
    switch (user.type) {
      case 'photographer':
        content = `
This photography contract ("Contract") is entered into by and between ${user.type} and ${clientName} ("Client") for services to be rendered at the wedding event on ${eventDate} at ${eventVenue}.

1.  **Services:** The Vendor agrees to provide photography services as described in the ${servicePackage} package. This includes [number] hours of coverage, [number] edited digital images, and a private online gallery.
2.  **Payment:** Client agrees to pay the total amount of ${servicePackage} to the Vendor. A non-refundable retainer of 50% is due upon signing this Contract. The remaining balance is due [number] days before the event date.
3.  **Intellectual Property:** Vendor retains the copyright to all photographs. Vendor grants the Client a personal, non-commercial license to use the images for personal use. Vendor may use images for promotional purposes unless otherwise agreed upon in writing.
4.  **Cancellation:** In the event of cancellation by the Client, all retainers paid are non-refundable.

This contract represents the entire agreement between the parties.
`;
        break;
      case 'caterer':
        content = `
This catering contract ("Contract") is entered into by and between ${user.type} and ${clientName} ("Client") for services to be rendered at the wedding event on ${eventDate} at ${eventVenue}.

1.  **Services:** The Vendor agrees to provide catering services as described in the ${servicePackage} package. This includes [menu details], food and beverage service for up to [number] guests.
2.  **Payment:** Client agrees to pay the total amount of ${servicePackage} to the Vendor. A non-refundable retainer of 50% is due upon signing this Contract. The remaining balance is due [number] days before the event date.
3.  **Guest Count:** A final guest count must be provided to the Vendor no later than [number] days before the event. The final invoice will be based on this count.
4.  **Cancellation:** In the event of cancellation by the Client, all retainers paid are non-refundable.

This contract represents the entire agreement between the parties.
`;
        break;
      case 'florist':
        content = `
This floral contract ("Contract") is entered into by and between ${user.type} and ${clientName} ("Client") for services to be rendered at the wedding event on ${eventDate} at ${eventVenue}.

1.  **Services:** The Vendor agrees to provide floral services as described in the ${servicePackage} package. This includes [itemized list of arrangements, e.g., bridal bouquet, boutonnieres, centerpieces].
2.  **Payment:** Client agrees to pay the total amount of ${servicePackage} to the Vendor. A non-refundable retainer of 50% is due upon signing this Contract. The remaining balance is due [number] days before the event date.
3.  **Substitutions:** The Vendor reserves the right to make substitutions of flowers and greenery in the event of unavailability due to seasonal or market conditions. Any substitutions will be of equal or greater value and in keeping with the overall style and color palette.
4.  **Cancellation:** In the event of cancellation by the Client, all retainers paid are non-refundable.

This contract represents the entire agreement between the parties.
`;
        break;
      default:
        content = `
This contract ("Contract") is entered into by and between a wedding vendor and ${clientName} ("Client") for services to be rendered on ${eventDate} at ${eventVenue}.

1.  **Services:** The Vendor agrees to provide services as described in the ${servicePackage} package.
2.  **Payment:** Client agrees to pay the total amount of ${servicePackage} to the Vendor. A non-refundable retainer is due upon signing this Contract.
3.  **Cancellation:** In the event of cancellation by the Client, all retainers paid are non-refundable.

This contract represents the entire agreement between the parties.
`;
    }
    setContractContent(content);
  };

  const clearSignaturePad = () => {
    signatureRef.current?.clear();
  };

  const renderLogin = () => (
    <div className="d-flex flex-column align-items-center justify-content-center vh-100 bg-light p-4">
      <div className="card shadow rounded-3 p-4 p-md-5 w-100" style={{ maxWidth: '400px' }}>
        <h1 className="h3 fw-bold text-center mb-4">Vendor Login</h1>
        <form
          className="d-grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const email = e.target.email.value;
            const password = e.target.password.value;
            handleLogin(email, password);
          }}
        >
          <div>
            <label className="form-label fw-bold" htmlFor="email">
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="e.g., photographer@test.com"
              className="form-control rounded-3"
              required
            />
          </div>
          <div>
            <label className="form-label fw-bold" htmlFor="password">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="password123"
              className="form-control rounded-3"
              required
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary fw-bold py-2 rounded-3"
          >
            Log In
          </button>
        </form>
        <div className="text-center text-muted mt-4">
          <p className="fw-bold">Test Credentials:</p>
          <ul className="list-unstyled text-start mx-auto" style={{ width: 'fit-content' }}>
            <li>photographer@test.com</li>
            <li>caterer@test.com</li>
            <li>florist@test.com</li>
            <li>Password for all: password123</li>
          </ul>
        </div>
      </div>
    </div>
  );

  const renderDashboard = () => (
    <div className="min-vh-100 bg-light p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h3 fw-bold">My Contracts</h1>
        <div className="d-flex align-items-center gap-3">
          <span className="text-muted">Logged in as: <span className="fw-bold">{user.type}</span></span>
          <button
            onClick={handleLogout}
            className="btn btn-danger rounded-3"
          >
            Log Out
          </button>
        </div>
      </div>

      <div className="text-end mb-4">
        <button
          onClick={handleCreateNewContract}
          className="btn btn-success fw-bold py-2 px-4 rounded-pill shadow-sm"
        >
          + Create New Contract
        </button>
      </div>

      <div className="row g-4">
        {contracts.length > 0 ? (
          contracts.map((contract) => (
            <div key={contract.id} className="col-12 col-md-6 col-lg-4">
              <div className="card shadow-sm h-100">
                <div className="card-body d-flex flex-column">
                  <h2 className="card-title h5 fw-bold mb-1">{contract.clientName}</h2>
                  <p className="card-subtitle text-muted mb-1">Event Date: {contract.eventDate}</p>
                  <p className="card-subtitle text-muted mb-1">Venue: {contract.eventVenue}</p>
                  <p className="card-subtitle text-muted">Service: {contract.servicePackage}</p>
                  <div className="mt-auto d-flex align-items-center justify-content-between pt-3">
                    {contract.signatureData ? (
                      <span className="text-success fw-bold d-flex align-items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-check-circle-fill me-1" viewBox="0 0 16 16"><path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zm-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.475 5.293 7.292a.75.75 0 0 0-1.06 1.06l2.973 2.972a.75.75 0 0 0 1.06 0l5.25-5.25a.75.75 0 0 0-.022-1.08z"/></svg>
                        Signed
                      </span>
                    ) : (
                      <span className="text-warning fw-bold d-flex align-items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-file-earmark-bar-graph-fill me-1" viewBox="0 0 16 16"><path d="M9.293 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4.707A1 1 0 0 0 13.707 4L10 .293A1 1 0 0 0 9.293 0zM9.5 3.5v-2l3 3h-2a1 1 0 0 1-1-1zM4.5 9a.5.5 0 0 1 0-1h6a.5.5 0 0 1 0 1h-6zm2 1.5a.5.5 0 0 1 0-1h3a.5.5 0 0 1 0 1h-3zm-2 1.5a.5.5 0 0 1 0-1h7a.5.5 0 0 1 0 1h-7zm0 1.5a.5.5 0 0 1 0-1h6a.5.5 0 0 1 0 1h-6z"/></svg>
                        Draft
                      </span>
                    )}
                    <button
                      onClick={() => handleEditContract(contract.id)}
                      className="btn btn-primary rounded-3"
                    >
                      View/Edit
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className="text-muted text-center col-12">No contracts created yet. Click the button to get started!</p>
        )}
      </div>
    </div>
  );

  const renderContractForm = () => {
    const isSigned = !!currentContract?.signatureData;
    const isEditing = !!currentContract;

    return (
      <div className="min-vh-100 bg-light p-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1 className="h3 fw-bold">{isEditing ? 'Edit Contract' : 'New Contract'}</h1>
          <button
            onClick={() => setCurrentPage('dashboard')}
            className="btn btn-secondary rounded-3"
          >
            Back to Dashboard
          </button>
        </div>

        <div className="card shadow rounded-3 p-4">
          <div className="row g-3 mb-4">
            <div className="col-12 col-md-6 col-lg-3">
              <label className="form-label fw-bold">Client Name</label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="form-control rounded-3"
                disabled={isSigned}
              />
            </div>
            <div className="col-12 col-md-6 col-lg-3">
              <label className="form-label fw-bold">Event Date</label>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="form-control rounded-3"
                disabled={isSigned}
              />
            </div>
            <div className="col-12 col-md-6 col-lg-3">
              <label className="form-label fw-bold">Event Venue</label>
              <input
                type="text"
                value={eventVenue}
                onChange={(e) => setEventVenue(e.target.value)}
                className="form-control rounded-3"
                disabled={isSigned}
              />
            </div>
            <div className="col-12 col-md-6 col-lg-3">
              <label className="form-label fw-bold">Service Package</label>
              <input
                type="text"
                value={servicePackage}
                onChange={(e) => setServicePackage(e.target.value)}
                className="form-control rounded-3"
                disabled={isSigned}
              />
            </div>
          </div>

          <div className="mb-4">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <label className="form-label fw-bold">Contract Content</label>
              {!isSigned && (
                <button
                  onClick={generateAIContent}
                  className="btn btn-dark rounded-3 btn-sm"
                >
                  AI Assist
                </button>
              )}
            </div>
            <textarea
              value={contractContent}
              onChange={(e) => setContractContent(e.target.value)}
              className="form-control rounded-3"
              style={{ height: '300px' }}
              disabled={isSigned}
            />
          </div>

          {isSigned ? (
            <div className="border border-secondary rounded-3 p-4 bg-light text-center">
              <h3 className="h5 fw-bold mb-3">Signed and Finalized</h3>
              <p className="text-muted">This contract was signed on {new Date(signedDate).toLocaleDateString()} at {new Date(signedDate).toLocaleTimeString()}.</p>
              <div className="d-flex flex-column align-items-center">
                {currentContract.signatureData.type === 'draw' ? (
                  <img src={currentContract.signatureData.dataUrl} alt="Signature" className="border-bottom border-secondary pb-2 mb-2 img-fluid" style={{ maxWidth: '250px' }} />
                ) : (
                  <p className="fs-1 signature-font mt-3">{currentContract.signatureData.text}</p>
                )}
                <span className="text-muted">Digital Signature</span>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-4">
                <label className="form-label fw-bold mb-2">Add Digital Signature</label>
                <div className="d-flex align-items-center gap-3 mb-3">
                  <button
                    onClick={() => {
                      setSignatureMode('draw');
                      setTypedSignature('');
                      clearSignaturePad();
                    }}
                    className={`btn rounded-3 ${signatureMode === 'draw' ? 'btn-primary' : 'btn-outline-secondary'}`}
                  >
                    Draw Signature
                  </button>
                  <button
                    onClick={() => {
                      setSignatureMode('text');
                      clearSignaturePad();
                    }}
                    className={`btn rounded-3 ${signatureMode === 'text' ? 'btn-primary' : 'btn-outline-secondary'}`}
                  >
                    Type Signature
                  </button>
                </div>
                {signatureMode === 'draw' && isSignatureScriptLoaded && (
                  <div className="border border-secondary rounded-3 p-2 bg-white">
                    <div className="position-relative">
                      <SignatureCanvas
                        ref={signatureRef}
                        canvasProps={{
                          width: 500,
                          height: 200,
                          className: 'sigCanvas w-100 rounded-3',
                        }}
                      />
                      <button
                        onClick={clearSignaturePad}
                        className="btn btn-sm btn-light position-absolute top-0 end-0 m-2"
                        title="Clear Signature"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-x" viewBox="0 0 16 16"><path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z"/></svg>
                      </button>
                    </div>
                  </div>
                )}
                {signatureMode === 'text' && (
                  <div className="border border-secondary rounded-3 p-2 bg-white">
                    <input
                      type="text"
                      value={typedSignature}
                      onChange={(e) => setTypedSignature(e.target.value)}
                      placeholder="Type your name here..."
                      className="w-100 form-control fs-4 signature-font"
                      style={{ border: 'none' }}
                    />
                  </div>
                )}
              </div>
              <div className="d-flex gap-3 mt-4">
                <button
                  onClick={handleSaveContract}
                  className="btn btn-secondary fw-bold w-100 py-2 rounded-3"
                >
                  Save Draft
                </button>
                <button
                  onClick={handleSignContract}
                  className="btn btn-primary fw-bold w-100 py-2 rounded-3"
                >
                  Sign & Finalize
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (currentPage) {
      case 'login':
        return renderLogin();
      case 'dashboard':
        return isLoggedIn ? renderDashboard() : renderLogin();
      case 'contract':
        return isLoggedIn ? renderContractForm() : renderLogin();
      default:
        return renderLogin();
    }
  };

  return (
    <div className="font-sans">
      <style>
        {`
        @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400;700&display=swap');
        .signature-font {
          font-family: 'Dancing Script', cursive;
        }
        .sigCanvas {
          touch-action: none;
        }
        `}
      </style>
      <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet" xintegrity="sha384-QWTKZyjpPEjISv5WaRU9OFeRpok6YctnYmDr5pNlyT2bRjXh0JMhjY6hW+ALEwIH" crossorigin="anonymous" />
      <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js" xintegrity="sha384-YvpcrYf0tY3lHB60NNkmXc5s9fDVZLESaAA55NDzOxhy9GkcIdslK1eN7N6jIeHz" crossorigin="anonymous"></script>
      <script src="https://cdnjs.cloudflare.com/ajax/libs/react/18.2.0/umd/react.development.js"></script>
      <script src="https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.2.0/umd/react-dom.development.js"></script>
      <script src="https://cdnjs.cloudflare.com/ajax/libs/signature_pad/1.5.3/signature_pad.min.js"></script>
      <script src="https://unpkg.com/react-signature-canvas@1.0.3/dist/react-signature-canvas.js"></script>
      {renderContent()}
    </div>
  );
};

export default App;
