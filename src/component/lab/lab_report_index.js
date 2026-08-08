import React, { useState, useEffect } from 'react';
import { Table, Button, Form, Row, Col, Card, Nav, Dropdown, Spinner } from 'react-bootstrap';
import axios from 'axios';
import { BASE_URL, NODE_BASE_URL, PUBLIC_URL } from '../../App';
import { Spin  } from 'antd';
import { TbReload } from "react-icons/tb";
import { GrView } from "react-icons/gr";
import { MdCancel } from "react-icons/md";
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';



const LabTest = () => {

  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(40);
  const [labData, setLabData] = useState([]);
  const [groupedData, setGroupedData] = useState([]);
  const [selectedTests, setSelectedTests] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    

    fetchData();
  }, []);

  const fetchData = async () => {
      try {
        const response = await axios.get(NODE_BASE_URL +'/lab/lab_report_index/lab_report_index');
        setLabData({
          select_lab_patient: response.data.select_lab_patient,
          select_total_lab_patient: response.data.select_total_lab_patient
        });
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

  useEffect(() => {
    if (labData.select_total_lab_patient && labData.select_lab_patient) {
      // Group lab tests by visit_id
      const grouped = labData.select_total_lab_patient.map(totalItem => {
        const tests = labData.select_lab_patient.filter(
          testItem => testItem.visit_id === totalItem.visit_id
        );
        return {
          ...totalItem,
          tests
        };
      });
      setGroupedData(grouped);
    }
  }, [labData]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value.toLowerCase());
    setCurrentPage(1); // Reset to first page when searching
  };

  const handleRefresh = () => {
    fetchData();
  };

  const handleTestSelection = (visitId, testId, isChecked) => {
    setSelectedTests(prev => ({
      ...prev,
      [visitId]: {
        ...prev[visitId],
        [testId]: isChecked
      }
    }));
  };

  const handleReportSubmit = async (visitId, patientId) => {
    try {
      const selectedTestIds = Object.entries(selectedTests[visitId] || {})
        .filter(([_, isChecked]) => isChecked)
        .map(([testId]) => testId);

      if (selectedTestIds.length === 0) {
        alert('Please select at least one test');
        return;
      }

      const response = await axios.post(NODE_BASE_URL +'/lab/lab_ajax_total/lab_ajax_total', {
        lab_test: selectedTestIds,
        patient_id: patientId,
        visit_id: visitId,
        report: 'report'
      });
      
        if (response.data.report_id) {
                window.open(`${PUBLIC_URL}/total_lab_print/${response.data.report_id}`, '_blank');
        }
        if (response.data.message === 'success') {
          navigate("/Lab/Lab_Entry_index",{ state: response.data });
       }
    } catch (error) {
      console.error('Error submitting report:', error);
      alert('Failed to generate report');
    }
  };

  const handleCancelTest = async (visitId, patientId) => {
    if (window.confirm('Are you sure you want to Cancel This Lab Test?')) {
      try {
        const selectedTestIds = Object.entries(selectedTests[visitId] || {})
          .filter(([_, isChecked]) => isChecked)
          .map(([testId]) => testId);

     const response = await axios.post(NODE_BASE_URL +'/lab/lab_ajax_total/lab_ajax_total', {
          lab_test: selectedTestIds,
          patient_id: patientId,
          visit_id: visitId,
          report: 'cancel'
        });

        if (response.data.success) {
          Swal.fire({
            title: 'Success',
            text: response.data.message,
            icon: 'success',
            confirmButtonText: 'OK'
          });
          fetchData(); // Refresh data after cancellation
        }
      } catch (error) {
        console.error('Error cancelling test:', error);
       // alert('Failed to cancel test');
      }
    }
  };

  // Filter data based on search term
  const filteredData = groupedData.filter(item => 
    item.patient_id.toLowerCase().includes(searchTerm) || 
    item.visit_id.toLowerCase().includes(searchTerm) || 
    item.name.toLowerCase().includes(searchTerm) || 
    item.tests.some(test => test.act_description.toLowerCase().includes(searchTerm))
  );

  // Pagination logic
  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredData.slice(indexOfFirstRow, indexOfLastRow);
  const pageNumbers = Math.ceil(filteredData.length / rowsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger mt-5">
        Error loading data: {error}
      </div>
    );
  }

  return (
    <div className="right_col" role="main">
      <div className="">
        <div className="row">
          <div className="col-md-12 col-sm-12">
            <Card>
              {/* <Card.Header>
                <Row>
                  <Col md={4}>
                    <Form.Group>
                      <Form.Label htmlFor="search2" style={{ fontWeight: 'bold' , color: 'red' }}>Search</Form.Label>
                      <Form.Control
                        type="text"
                        id="search2"
                        autoComplete="off"
                        onChange={handleSearch}
                        placeholder="Search by patient ID, visit ID or name"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={8}>
                  <div className='d-flex justify-content-end align-items-center gap-2 mt-4'>
                    <Button variant="primary" title='Reload' onClick={handleRefresh} size="sm" >
                      <TbReload size={20} />
                      </Button>
                      </div>
                  </Col>
                </Row>
              </Card.Header> */}
                <Card.Header className="d-flex justify-content-between align-items-center">
                  <div style={{ width: '300px' }}>
                    <Form.Label style={{ color: 'red', fontWeight: 'bold' }}>
                      Search
                    </Form.Label>
                    <Form.Control
                      type="text"
                      onChange={handleSearch}
                      placeholder="Search..."
                    />
                  </div>
                  <Button variant="success" onClick={handleRefresh}>
                    <TbReload size={18} />
                  </Button>
                </Card.Header>
              <Card.Body>
                {groupedData.length === 0 ? (
                  <div className="text-center">No lab test data available</div>
                ) : (
                  <>
                    <Table striped bordered hover responsive>
                      <thead>
                        <tr>
                          <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Sl No</th>
                          <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Patient Id</th>
                          <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Visit Id</th>
                          <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Patient Name</th>
                          <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Order Date</th>
                          <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Payment</th>
                          <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Test Name</th>
                          <th style={{ backgroundColor: '#2737439c', color: '#F9F9F9', fontWeight: 'bold' }}>Report</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentRows.map((item, index) => (
                          <tr key={item.visit_id}>
                            <td>{indexOfFirstRow + index + 1}</td>
                            <td>{item.patient_id}</td>
                            <td>{item.visit_id}</td>
                            <td>{item.name}</td>
                            <td>
                              {item.tests.map((test, i) => (
                                <div key={i}>{test.c_date}</div>
                              ))}
                            </td>
                            <td>
                              {item.tests.map((test, i) => (
                                <div 
                                  key={i}
                                  className={test.status === 'paid' ? 'text-success' : 'text-danger'}
                                >
                                  {test.status.charAt(0).toUpperCase() + test.status.slice(1)}
                                </div>
                              ))}
                            </td>
                            <td>
                              <Form>
                                {item.tests.map((test, i) => (
                                  <Form.Check
                                    key={test.lab_id}
                                    type="checkbox"
                                    id={`test-${test.lab_id}`}
                                    label={test.act_description}
                                    checked={selectedTests[item.visit_id]?.[test.lab_id] || false}
                                    onChange={(e) => 
                                      handleTestSelection(item.visit_id, test.lab_id, e.target.checked)
                                    }
                                  />
                                ))}
                              </Form>
                            </td>
                            <td className="text-center">
                                <div className="d-flex justify-content-center align-items-center gap-2 flex-wrap" style={{ content: 'center' }}>
                              <Button
                                title='View Report'
                                variant="success" 
                                size="sm"
                                className="mb-1"
                                onClick={() => handleReportSubmit(item.visit_id, item.patient_id)}
                              >
                                <GrView size={15} />
                              </Button>{'     '}
                              <Button
                                title='Cancel Test'
                                variant="danger" 
                                size="sm"
                                onClick={() => handleCancelTest(item.visit_id, item.patient_id)}
                              >
                                <MdCancel size={15} />
                              </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                    
                    {/* Pagination */}
                    {pageNumbers > 1 && (
                      <nav>
                        <ul className="pagination justify-content-center">
                          <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                            <button 
                              className="page-link" 
                              onClick={() => paginate(currentPage - 1)}
                            >
                              Previous
                            </button>
                          </li>
                          
                          {Array.from({ length: Math.min(5, pageNumbers) }, (_, i) => {
                            let pageNum;
                            if (pageNumbers <= 5) {
                              pageNum = i + 1;
                            } else if (currentPage <= 3) {
                              pageNum = i + 1;
                            } else if (currentPage >= pageNumbers - 2) {
                              pageNum = pageNumbers - 4 + i;
                            } else {
                              pageNum = currentPage - 2 + i;
                            }
                            
                            return (
                              <li 
                                key={pageNum}
                                className={`page-item ${currentPage === pageNum ? 'active' : ''}`}
                              >
                                <button 
                                  className="page-link" 
                                  onClick={() => paginate(pageNum)}
                                >
                                  {pageNum}
                                </button>
                              </li>
                            );
                          })}
                          
                          <li className={`page-item ${currentPage === pageNumbers ? 'disabled' : ''}`}>
                            <button 
                              className="page-link" 
                              onClick={() => paginate(currentPage + 1)}
                            >
                              Next
                            </button>
                          </li>
                        </ul>
                      </nav>
                    )}
                  </>
                )}
              </Card.Body>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LabTest;