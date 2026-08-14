import "bootstrap/dist/css/bootstrap.css";
import { HashRouter as Router, Routes, Route, Link } from 'react-router-dom';

// COMMON MODULES IMPORTS
import Login from "./components/Login";
import AppBar from "./components/AppBar";
import Dashboard from "./components/Dashboard";
import BillPrint from "./components/BillPrint";

// STOCK MODULES IMPORTS
import NonSerialNo from "./components/StockAdjustment/NonSerialNo";
import BatchWise from "./components/StockAdjustment/BatchWise";
import SerialNoWise from "./components/StockAdjustment/SerialNoWise";
import TransferApprove from "./components/StockAdjustment/TransferApprove";
import TransferRequest from "./components/StockAdjustment/TransferRequest";
import SelfTransfer from "./components/StockAdjustment/SelfTransfer";

// PURCHASE MODULES IMPORTS
import PurchaseOrder from "./components/Purchase/PurchaseOrder";
import PurchaseOrderCreate from "./components/Purchase/PurchaseOrderCreate";
import PurchaseEntry from "./components/Purchase/PurchaseEntry";
import PurchaseReturn from "./components/Purchase/PurchaseReturn";
import PurchaseReturnEntry from "./components/Purchase/PurchaseReturnEntry";

// SALES MODULES IMPORTS
import SalesBills from "./components/Sales/SalesBills";
import SalesEntry from "./components/Sales/SalesEntry";
import SalesReturn from "./components/Sales/SalesReturn";
import SalesReturnEntry from "./components/Sales/SalesReturnEntry";
import OpenSalesReturn from "./components/Sales/OpenSalesReturn";

// SETTLEMENTS MODULES IMPORTS
import SupplierSettlement from "./components/Settlement/SupplierSettlement";
import SupplierSettlementEntry from "./components/Settlement/SupplierSettlementEntry";
import CustomerCollection from "./components/Settlement/CustomerCollection";
import CustomerCollectionEntry from "./components/Settlement/CustomerCollectionEntry";
import PaymentReceiptsIndex from "./components/Settlement/PaymentReceiptsIndex";

// REPORTS MODULES IMPORTS
import Report from "./components/Reports/Report";
import StockReport from "./components/Reports/StockReport";
import StockAdjustmentReport from "./components/Reports/StockAdjustmentReport";
import StockTransferReport from "./components/Reports/StockTransferReport";
import StockTransferReportView from "./components/Reports/StockTransferReportView";
import PurchaseReport from "./components/Reports/PurchaseReport/PurchaseReport";
import PurchaseReportView from "./components/Reports/PurchaseReport/PurchaseReportView";
import P_SupplierWiseReport from "./components/Reports/PurchaseReport/SupplierWiseReport";
import P_ItemWiseReport from "./components/Reports/PurchaseReport/ItemWiseReport";
import ItemTransactionReport from "./components/Reports/ItemTransactionReport";
import PaymentTransactionReport from "./components/Reports/PaymentTransactionReport";
import CustomerCollectionReport from "./components/Reports/CustomerCollectionReport";
import SupplierSettlementReport from "./components/Reports/SupplierSettlementReport";
import PaymentCollectionReport from "./components/Reports/PaymentCollectionReport";

import SalesReport from "./components/Reports/SalesReport/SalesReport";
import SalesReportView from "./components/Reports/SalesReport/SalesReportView";

// MASTER MODULES IMPORTS
import Bank from "./components/Masters/Bank";
import Customer from "./components/Masters/Customer";
import Location from "./components/Masters/Location";
import AddLocation from "./components/Masters/AddLocation";
import UserCreate from "./components/Masters/UserCreate";
import AddUser from "./components/Masters/AddUser";
import Items from "./components/Masters/Item";
import Supplier from "./components/Masters/Supplier";
import PriceUpdate from "./components/Masters/PriceUpdate";
import ItemMapping from "./components/Masters/SupplierItemMapping";
import BoxQTYUpdate from "./components/Masters/BoxQTYUpdate";

// PAYMENTS INCLUDES
import { PaymentProvider } from "./components/Includes/PaymentContext";

export const BASE_URL = 'http://192.168.1.109:81/cri_enquiry_calls/public/api';
export const IMG_BASE_URL = 'http://192.168.1.109:81/cri_enquiry_calls/storage/app/public/';

// export const BASE_URL = 'https://apps.grssuite.com/GRSSHOP/GRSSHOPLARAVEL/public/api';
// export const IMG_BASE_URL = 'https://apps.grssuite.com/GRSSHOP/GRSSHOPLARAVEL/storage/app/public/';

function App() {
  return (
    <>
      <PaymentProvider>
        <Router basename="/">
          <AppBar />
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/Dashboard" element={<Dashboard />} />
            <Route path="/BillPrint" element={<BillPrint />} />

            {/* MASTERS */}
            <Route path="/Bank" element={<Bank />} />
            <Route path="/Customer" element={<Customer />} />
            <Route path="/Location" element={<Location />} />
            <Route path="/Add_Location" element={<AddLocation />} />
            <Route path="/User" element={<UserCreate />} />
            <Route path="/Add_User" element={<AddUser />} />
            <Route path="/Items" element={<Items />} />
            <Route path="/Supplier" element={<Supplier />} />
            <Route path="/PriceUpdate" element={<PriceUpdate />} />
            <Route path="/ItemMapping" element={<ItemMapping />} />
            <Route path="/ItemBoxQty" element={<BoxQTYUpdate />} />
            {/* <Route path="/Add_Item" element={<AddItem />} /> */}
            {/* <Route path="/Add_Supplier" element={<SupplierAdd />} /> */}

            {/* Purchase Route's */}
            <Route path="/PurchaseOrder" element={<PurchaseOrder />} />
            <Route path="/PurchaseOrderCreate" element={<PurchaseOrderCreate />} />
            <Route path="/PurchaseEntry" element={<PurchaseEntry />} />
            <Route path="/PurchaseReturn" element={<PurchaseReturn />} />
            <Route path="/PurchaseReturnEntry" element={<PurchaseReturnEntry />} />

            {/* Sales Route's */}
            <Route path="/SalesBills" element={<SalesBills />} />
            <Route path="/SalesEntry" element={<SalesEntry />} />
            <Route path="/SalesReturn" element={<SalesReturn />} />
            <Route path="/SalesReturnEntry" element={<SalesReturnEntry />} />
            <Route path="/OpenSalesReturn" element={<OpenSalesReturn />} />

            {/* Stock Adjustment Route's */}
            <Route path="/NonSerialNo" element={<NonSerialNo />} />
            <Route path="/BatchWise" element={<BatchWise />} />
            <Route path="/SerialNoWise" element={<SerialNoWise />} />
            <Route path="/TransferApprove" element={<TransferApprove />} />
            <Route path="/TransferRequest" element={<TransferRequest />} />
            <Route path="/SelfTransfer" element={<SelfTransfer />} />

            {/* Settlement Route's */}
            <Route path="/SupplierSettlement" element={<SupplierSettlement />} />
            <Route path="/SupplierSettlementEntry" element={<SupplierSettlementEntry />} />
            <Route path="/CustomerCollection" element={<CustomerCollection />} />
            <Route path="/CustomerCollectionEntry" element={<CustomerCollectionEntry />} />
            <Route path="/PaymentReceipts" element={<PaymentReceiptsIndex />} />

            {/* Reports Route's */}
            <Route path="/Report" element={<Report />} />
            <Route path="/PurchaseReport" element={<PurchaseReport />} />
            <Route path="/PurchaseReportView" element={<PurchaseReportView />} />
            <Route path="/P_SupplierWiseReport" element={<P_SupplierWiseReport />} />
            <Route path="/P_ItemWiseReport" element={<P_ItemWiseReport />} />
            <Route path="/StockReport" element={<StockReport />} />
            <Route path="/StockAdjustmentReport" element={<StockAdjustmentReport />} />
            <Route path="/StockTransferReport" element={<StockTransferReport />} />
            <Route path="/StockTransferReportView" element={<StockTransferReportView />} />
            <Route path="/ItemTransactionReport" element={<ItemTransactionReport />} />
            <Route path="/PaymentTransactionReport" element={<PaymentTransactionReport />} />
            <Route path="/SalesReport" element={<SalesReport />} />
            <Route path="/SalesReportView" element={<SalesReportView />} />
            <Route path="/CustomerCollectionReport" element={<CustomerCollectionReport />} />
            <Route path="/SupplierSettlementReport" element={<SupplierSettlementReport />} />
            <Route path="/PaymentCollectionReport" element={<PaymentCollectionReport />} />
          </Routes>
        </Router>
      </PaymentProvider>
    </>
  );
}

export default App;
