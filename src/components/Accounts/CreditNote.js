import React, { useEffect, useState } from 'react';
import { Input, Button, message, Divider, Select, DatePicker, Typography, Modal } from 'antd';
import axios from 'axios';
import moment from 'moment';
import jsPDF from 'jspdf';
import { BASE_URL } from "../../App.js";

const { Text } = Typography;
const { Option } = Select;

export default function GeneralJournalVoucher() {
  const [spinning, setSpinning] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();
  const [documentDate, setDocumentDate] = useState(null);
  const [referenceNumber, setReferenceNumber] = useState("");
  const [referenceDate, setReferenceDate] = useState(null);
  const [LNL, setLNL] = useState([]);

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
    axios.post(BASE_URL + '/CommonApi', { type: "AccountLedgerListLoad" })
      .then(response => {
        setLNL(response.data.message)
      }).catch(error => {
        AlertMsg("warning", error?.response?.data?.message || "Error fetching data", 2);
        // messageApi.open({ type: "warning", content: error.message, duration: 1 })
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

  // Helper to convert number to English words
  function numberToWords(num) {
    if (num === 0) return 'Zero';
    const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const g = ['', 'Thousand', 'Million', 'Billion', 'Trillion'];

    const makeGroup = ([h, t, o]) => {
      let str = '';
      if (h !== '0') {
        str += a[parseInt(h)] + ' Hundred ';
      }
      if (t !== '0' || o !== '0') {
        if (t === '0') {
          str += a[parseInt(o)];
        } else if (t === '1') {
          str += a[parseInt(t + o)];
        } else {
          str += b[parseInt(t)] + (o !== '0' ? ' ' + a[parseInt(o)] : '');
        }
      }
      return str;
    };

    let parts = parseFloat(num).toFixed(2).split('.');
    let integerPart = parseInt(parts[0]);
    let decimalPart = parseInt(parts[1]);

    let str = '';
    let groupIdx = 0;

    let numStr = integerPart.toString();
    while (numStr.length % 3 !== 0) {
      numStr = '0' + numStr;
    }

    for (let i = numStr.length; i > 0; i -= 3) {
      let grp = numStr.substring(i - 3, i);
      let grpStr = makeGroup(grp.split(''));
      if (grpStr) {
        str = grpStr + ' ' + g[groupIdx] + ' ' + str;
      }
      groupIdx++;
    }

    str = str.trim();
    if (decimalPart > 0) {
      let decStr = '';
      if (decimalPart < 20) {
        decStr = a[decimalPart];
      } else {
        let d1 = Math.floor(decimalPart / 10);
        let d2 = decimalPart % 10;
        decStr = b[d1] + (d2 !== 0 ? ' ' + a[d2] : '');
      }
      str += ' and ' + decStr + ' Paise';
    }

    return str + ' Only';
  }

  const downloadPDF = (docNo) => {
    setSpinning(true);
    const payload = {
      type: "CreditNoteReportView",
      DocumentNumber: docNo
    };

    axios.post(BASE_URL + '/CommonApi', payload)
      .then(response => {
        const data = response.data.message;
        const companyDetails = data.CompanyDetails[0] || null;
        const partyDetails = data.PartyDetails || null;
        const voucherDetails = data.VoucherDetails || null;
        const detailTableBody = data.table_body || [];

        const doc = new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: 'a4'
        });

        const pageWidth = doc.internal.pageSize.getWidth();
        const centerText = (text, y) => {
          if (!text) return;
          const textWidth = doc.getTextWidth(text);
          const x = (pageWidth - textWidth) / 2;
          doc.text(text, x, y);
        };

        // 1. Company Header
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        centerText(companyDetails?.Company_Name || '-', 15);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        centerText(companyDetails?.Address || '-', 20);

        let contactInfo = "";
        if (companyDetails?.Phone || companyDetails?.Mobile) {
          contactInfo = `Ph.No: ${companyDetails.Phone || ''} ${companyDetails.Mobile || ''}`.trim();
        }
        centerText(contactInfo, 24);
        centerText(`GST NUMBER  ${companyDetails?.GST_No || '-'}`, 28);

        // Title
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        centerText("CREDIT NOTE", 34);

        // 2. Party and Voucher Info
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9.5);
        doc.text("TO:", 15, 42);

        doc.setFont("helvetica", "bold");
        doc.text(partyDetails?.Name || '-', 15, 47);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.text(`GST NUMBER  ${partyDetails?.GSTNo || '-'}`, 15, 52);

        const partyAddrLines = doc.splitTextToSize(partyDetails?.Address || '-', 100);
        partyAddrLines.forEach((line, index) => {
          doc.text(line, 15, 57 + (index * 4));
        });

        const vNo = `Number :  ${docNo}`;
        const vDt = `Date     :  ${voucherDetails?.DocumentDate ? moment(voucherDetails.DocumentDate).format('DD-MM-YYYY') : '-'}`;
        const refNo = `Ref.No  :  ${voucherDetails?.ReferenceNumber || '.'}`;
        const refDt = `Ref.Dt. :  ${voucherDetails?.ReferenceDate ? moment(voucherDetails.ReferenceDate).format('DD-MM-YYYY') : '-'}`;

        doc.setFont("helvetica", "normal");
        doc.text(vNo, 130, 42);
        doc.text(vDt, 130, 47);
        doc.text(refNo, 130, 52);
        doc.text(refDt, 130, 57);

        // 3. Lines section
        let startY = 70;
        doc.setLineWidth(0.3);
        doc.line(15, startY, 195, startY);

        startY += 5;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9.5);
        doc.text("DESCRIPTION", 15, startY);
        doc.text("AMOUNT", 195, startY, { align: 'right' });

        startY += 3;
        doc.line(15, startY, 195, startY);

        startY += 6;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);

        detailTableBody.forEach((row) => {
          if (row.Narration === 'Total') return;

          const ledgerName = row.LedgerName || row.AccountName || '';
          const narrationText = row.Narration ? ` - ${row.Narration}` : '';
          const description = `${ledgerName}${narrationText}`;

          const amtVal = parseFloat(row.Credit || 0) > 0 ? row.Credit : row.Debit;
          const amountText = parseFloat(amtVal || 0).toFixed(2);

          const descLines = doc.splitTextToSize(description, 130);
          descLines.forEach((line, lineIdx) => {
            doc.text(line, 15, startY + (lineIdx * 4.5));
          });

          doc.text(amountText, 195, startY, { align: 'right' });

          startY += Math.max(descLines.length * 4.5, 7);
        });

        const totalRow = detailTableBody.find(r => r.Narration === 'Total');
        const totalAmountStr = totalRow ? String(totalRow.Credit || '0.00').replace(/,/g, '') : '0.00';
        const totalAmount = parseFloat(totalAmountStr);

        startY += 3;
        doc.line(15, startY, 195, startY);

        startY += 5;
        doc.setFont("helvetica", "bold");
        doc.text(totalAmount.toFixed(2), 195, startY, { align: 'right' });

        startY += 3;
        doc.line(15, startY, 195, startY);

        startY += 7;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.text(`Rs.  ${numberToWords(totalAmount)}`, 15, startY);

        doc.setFont("helvetica", "bold");
        doc.text(`For   ${companyDetails?.Company_Name || ''}`, 130, startY);

        startY += 22;
        doc.line(15, startY, 195, startY);

        startY += 5;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.text("Payer's Signature", 25, startY);
        doc.text("Authorized Signature", 145, startY);

        doc.save(`Credit_Note_${docNo}.pdf`);
        messageApi.open({ type: "success", content: "PDF downloaded successfully!", duration: 2 });
      })
      .catch(err => {
        AlertMsg("warning", "Error downloading PDF: " + (err?.response?.data?.message || err?.message || "Unknown error"), 5);
      })
      .finally(() => {
        setSpinning(false);
      });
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
      FromName: "CRN"
    };

    setSpinning(true);
    axios.post(BASE_URL + '/CommonApi', payload)
      .then(response => {
        const docNo = response.data && response.data.DocNo;

        Modal.confirm({
          title: 'Voucher Submitted Successfully!',
          content: `Voucher Number: ${docNo || '-'}. Would you like to download the PDF report?`,
          okText: 'Download PDF',
          cancelText: 'Cancel',
          onOk() {
            if (docNo) {
              downloadPDF(docNo);
            }
          }
        });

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
          <h6><b>Credit Note</b></h6>
        </Divider>
        <div className="row">
          <div className="col-md-4">
            <label>Document Date</label>
            <DatePicker
              style={{ width: "100%" }}
              placeholder="Document Date"
              value={documentDate}
              onChange={setDocumentDate}
              format="DD-MM-YYYY"
            />
          </div>
          <div className="col-md-4">
            <label>Reference Number</label>
            <Input
              placeholder="Reference Number"
              value={referenceNumber}
              onChange={(e) => setReferenceNumber(e.target.value)}
            />
          </div>
          <div className="col-md-4">
            <label>Reference Date</label>
            <DatePicker
              style={{ width: "100%" }}
              placeholder="Reference Date"
              value={referenceDate}
              onChange={setReferenceDate}
              format="DD-MM-YYYY"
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
                {LNL.map((ledger) => (
                  <Option key={ledger.Value} value={ledger.Value}>{ledger.Label}</Option>
                ))}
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
              />
            </div>
            <div className="col-md-2">
              {index === 0 && (<Text>Credit</Text>)}
              <Input
                placeholder="Credit"
                value={row.Credit}
                onChange={(e) => handleChange(index, "Credit", e.target.value.replace(/[^0-9.]/g, ''))}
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
                {LNL.map((ledger) => (
                  <Option key={ledger.Value} value={ledger.Value}>{ledger.Label}</Option>
                ))}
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
