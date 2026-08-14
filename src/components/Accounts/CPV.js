import React, { useEffect, useState } from 'react';
import { Input, Button, message, Divider, Select, DatePicker, Typography } from 'antd';
import axios from 'axios';
import moment from 'moment';
import { BASE_URL } from "../../App.js";

const { Text } = Typography;
const { Option } = Select;

export default function GeneralJournalVoucher() {
  const [spinning, setSpinning] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();
  const [documentDate, setDocumentDate] = useState(null);
  const [referenceNumber, setReferenceNumber] = useState("");
  const [referenceDate, setReferenceDate] = useState(null);
  const [List, setList] = useState([]);
  const [List1, setList1] = useState([]);

  const [fixedRows, setFixedRows] = useState([
    { id: 1, AccountName: null, Narration: "", Debit: 0, Credit: 0 },
    { id: 2, AccountName: null, Narration: "", Debit: 0, Credit: 0 },
  ]);
  const [dynamicRows, setDynamicRows] = useState([]);

  const UserID = localStorage.getItem('UserID');
  const UserLocation = localStorage.getItem('UserLocation');

  const AlertMsg = (type, msg, duration) => {
    messageApi.open({
      type: type,
      content: msg,
      duration: duration,
    });
  };

  useEffect(() => {
    setDocumentDate(null);
    setReferenceNumber("");
    setReferenceDate(null);
    setFixedRows([{ id: 1, AccountName: null, Narration: "", Debit: 0, Credit: 0 }, { id: 2, AccountName: null, Narration: "", Debit: 0, Credit: 0 },]);
    setDynamicRows([]);
    LedgerNameListLoad();
  }, []);

  const LedgerNameListLoad = () => {
    setSpinning(true);
    axios.post(BASE_URL + '/CommonApi', { type: "CVListLoad" })
      .then(response => {
        setList(response.data.message.List)
        setList1(response.data.message.List1)
      }).catch(error => {
        AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
      }).finally(() => {
        setSpinning(false)
      });
  };

  const addRow = () => {
    const lastRow = dynamicRows.length > 0 ? dynamicRows[dynamicRows.length - 1] : fixedRows[1];
    if (!lastRow.AccountName || !lastRow.Narration || lastRow.Debit === "" || lastRow.Credit === "") {
      AlertMsg("info", "Please fill in all fields before adding a new row.!", 2);
      return false;
    }
    // Check for debit Amount And Credit Amount Are 0
    if (lastRow.Debit === "0" && lastRow.Credit === "0") {
      AlertMsg("info", "The Debit Amount and Credit Amount not both be zero!", 2);
      return false;
    }
    setDynamicRows([...dynamicRows, { id: Date.now(), AccountName: null, Narration: "", Debit: 0, Credit: 0 }]);
  };

  const removeRow = (id) => {
    setDynamicRows(dynamicRows.filter(row => row.id !== id));
  };

  const handleChange = (index, field, value, isFixed = true) => {
    if (isFixed) {
      setFixedRows(prevRows =>
        prevRows.map((row, idx) => idx === index ? { ...row, [field]: value } : row)
      );
    } else {
      setDynamicRows(prevRows =>
        prevRows.map(row => row.id === index ? { ...row, [field]: value } : row)
      );
    }
  };

  const calculateTotals = () => {
    const totalDebit = [...fixedRows, ...dynamicRows].reduce((sum, row) => sum + (parseFloat(row.Debit) || 0), 0);
    const totalCredit = [...fixedRows, ...dynamicRows].reduce((sum, row) => sum + (parseFloat(row.Credit) || 0), 0);
    return { totalDebit, totalCredit };
  };

  const handleSubmit = async () => {
    const { totalDebit, totalCredit } = calculateTotals();
    if (!documentDate) {
      AlertMsg("info", "Fill Document Date.!", 2);
      return false;
    }
    if (!referenceNumber) {
      AlertMsg("info", "Fill Reference Number.!", 2);
      return false;
    }
    if (!referenceDate) {
      AlertMsg("info", "Fill Reference Date.!", 2);
      return false;
    }

    if (totalDebit !== totalCredit) {
      AlertMsg("info", "Total Debit Amount and Credit Amount must be equal!", 2);
      return false;
    }

    if (totalDebit === 0 && totalCredit === 0) {
      AlertMsg("info", "The Debit Amount and Credit Amount not both be zero!", 2);
      return false;
    }

    const allRows = [...fixedRows, ...dynamicRows];
    // Check for duplicate account names
    const accountNames = allRows.map(row => row.AccountName);
    const uniqueAccounts = new Set(accountNames);
    if (accountNames.length !== uniqueAccounts.size) {
      AlertMsg("info", "Account Name must not be the same.!", 2);
      return false;
    }

    const payload = {
      documentDate: documentDate ? moment(documentDate).format("YYYY-MM-DD") : null,
      referenceDate: referenceDate ? moment(referenceDate).format("YYYY-MM-DD") : null,
      referenceNumber,
      entries: [...fixedRows, ...dynamicRows],
      UserID: UserID,
      type: "AccInsertCommon",
      FromName: "CPV"
    };

    setSpinning(true);
    axios.post(BASE_URL + '/CommonApi', payload)
      .then(response => {
        AlertMsg("success", "Voucher submitted successfully!", 2);
        setDocumentDate(null);
        setReferenceNumber("");
        setReferenceDate(null);
        setFixedRows([{ id: 1, AccountName: null, Narration: "", Debit: 0, Credit: 0 }, { id: 2, AccountName: null, Narration: "", Debit: 0, Credit: 0 },]);
        setDynamicRows([]);
      }).catch(error => {
        AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
      }).finally(() => {
        setSpinning(false)
      });
  };

  return (
    <>
      {contextHolder}
      <div className="m-4">
        <Divider style={{ borderColor: "#1677ff" }}>
          <h6><b>Cash Payment Voucher</b></h6>
        </Divider>
        <div className="row">
          <div className="col-md-4">
            <label>Document Date</label>
            <DatePicker
              style={{ width: "100%" }}
              placeholder="Document Date"
              onChange={setDocumentDate}
            />
          </div>
          <div className="col-md-4">
            <label>Reference Number</label>
            <Input
              placeholder="Reference Number"
              onChange={(e) => setReferenceNumber(e.target.value)}
            />
          </div>
          <div className="col-md-4">
            <label>Reference Date</label>
            <DatePicker
              style={{ width: "100%" }}
              placeholder="Reference Date"
              onChange={setReferenceDate}
            />
          </div>
        </div>
        <Divider style={{ borderColor: "#1677ff" }} />

        {fixedRows.map((row, index) => (
          <div className="row mt-2" key={row.id}>
            <div className="col-md-3">
              {index === 0 && (<Text>Account Name</Text>)}
              <Select
                showSearch
                optionFilterProp="children"
                filterOption={(input, option) =>
                  (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                }
                style={{ width: "100%" }}
                placeholder="Account Name"
                value={row.AccountName}
                onChange={(value) => handleChange(index, "AccountName", value)}
              >
                {index === 0 && (
                  <>
                    {List && List.length > 0 ? (
                      List.map((row) => (
                        <Option key={row.Value} value={row.Value} label={row.Label}>
                          {row.Label}
                        </Option>
                      ))
                    ) : null}
                  </>
                )}
                {index === 1 && (
                  <>
                    {List1 && List1.length > 0 ? (
                      List1.map((row) => (
                        <Option key={row.Value} value={row.Value} label={row.Label}>
                          {row.Label}
                        </Option>
                      ))
                    ) : null}
                  </>
                )}
              </Select>
            </div>
            <div className="col-md-3">
              {index === 0 && (<Text>Narration</Text>)}
              <Input
                placeholder="Narration"
                value={row.Narration}
                onChange={(e) => handleChange(index, "Narration", e.target.value.toUpperCase())}
              />
            </div>
            <div className="col-md-2">
              {index === 0 && (<Text>Debit</Text>)}
              <Input
                placeholder="Debit"
                value={row.Debit}
                onChange={(e) => handleChange(index, "Debit", e.target.value.replace(/[^0-9.]/g, ''))}
                disabled={index === 0}
              />
            </div>
            <div className="col-md-2">
              {index === 0 && (<Text>Credit</Text>)}
              <Input
                placeholder="Credit"
                value={row.Credit}
                onChange={(e) => handleChange(index, "Credit", e.target.value.replace(/[^0-9.]/g, ''))}
                disabled={index === 1}
              />
            </div>
            {index === 1 && (
              <div className="col-md-2">
                <Button type="primary" onClick={addRow} >
                  Add Next
                </Button>
              </div>
            )}
          </div>
        ))}

        {dynamicRows.map((row) => (
          <div className="row mt-2" key={row.id}>
            <div className="col-md-3">
              <Select
                showSearch
                optionFilterProp="children"
                filterOption={(input, option) =>
                  (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                }
                style={{ width: "100%" }}
                placeholder="Account Name"
                value={row.AccountName}
                onChange={(value) => handleChange(row.id, "AccountName", value, false)}
              >
                {List1 && List1.length > 0 ? (
                  List1.map((row) => (
                    <Option key={row.Value} value={row.Value} label={row.Label}>
                      {row.Label}
                    </Option>
                  ))
                ) : null}
              </Select>
            </div>
            <div className="col-md-3">
              <Input
                placeholder="Narration"
                value={row.Narration}
                onChange={(e) => handleChange(row.id, "Narration", e.target.value.toUpperCase(), false)}
              />
            </div>
            <div className="col-md-2">
              <Input
                placeholder="Debit"
                value={row.Debit}
                onChange={(e) => handleChange(row.id, "Debit", e.target.value.replace(/[^0-9.]/g, ''), false)}
              />
            </div>
            <div className="col-md-2">
              <Input
                placeholder="Credit"
                value={row.Credit}
                onChange={(e) => handleChange(row.id, "Credit", e.target.value.replace(/[^0-9.]/g, ''), false)}
                disabled
              />
            </div>
            <div className="col-md-2">
              <Button danger onClick={() => removeRow(row.id)}>
                Remove
              </Button>
            </div>
          </div>
        ))}

        <Divider />
        <center>
          <Button type="primary" onClick={handleSubmit} loading={spinning}>
            <b>Submit</b>
          </Button>
        </center>
      </div>
    </>
  );
}
