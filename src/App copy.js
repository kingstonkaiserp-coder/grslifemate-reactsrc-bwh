import React , { useState, useEffect, useRef } from 'react';
import Login from './component/login';
import Dashboards from './component/Dashboard';
import { Layout, Menu, Button } from "antd";
import {  BrowserRouter as Router,Routes, Route, NavLink, useLocation, useNavigate } from "react-router-dom";
import { LogoutOutlined, HomeOutlined, MenuFoldOutlined, MenuUnfoldOutlined } from "@ant-design/icons";
import Logo from './images/b.png';
import { menus } from './component/layout/menus';
import { iconMapper } from './component/layout/iconMapper';
import "./App.css";

//pages call 
import PatientSearch from './component/patientRegistration/patientSearch';
import BillCreate from './component/Pharmacy/BillCreate/createbill';
import BillCreateNew from './component/Pharmacy/BillCreate/createBillNew';

export const  BASE_URL  = 'http://127.0.0.1:8000/api';
//export const  BASE_URL  = '192.168.1.100:8080/smh/public/api';

const AUTO_LOGOUT_TIME = 20 * 60 * 1000;

const { Header, Content, Footer, Sider } = Layout;

function App() {
const location = useLocation();
  const navigate = useNavigate();
  // const [collapsed, setCollapsed] = useState(false);
  const [collapsed, setCollapsed] = useState(window.innerWidth < 768);
  let logoutTimer;

  const handleLogout = () => {
    localStorage.removeItem("id");
    localStorage.removeItem("emp_id");
    localStorage.removeItem("name");
    localStorage.removeItem("email");
    localStorage.removeItem("location");
    localStorage.removeItem("access_group");
    navigate("/");
  };

  const resetLogoutTimer = () => {
    if (logoutTimer) clearTimeout(logoutTimer);
    logoutTimer = setTimeout(() => {
      handleLogout();
    }, AUTO_LOGOUT_TIME);
  };

  const getCurrentTitle = (menuList, path) => {
  for (const item of menuList) {
    if (item.path === path) return item.subtitle;
    if (item.submenus) {
      const subTitle = getCurrentTitle(item.submenus, path);
      if (subTitle) return subTitle;
    }
  }
  return null;
};

  useEffect(() => {
    const events = ["mousemove", "keydown", "click"];

    const resetTimer = () => {
      resetLogoutTimer();
    };

    events.forEach((event) => window.addEventListener(event, resetTimer));

    resetLogoutTimer();

    return () => {
      events.forEach((event) => window.removeEventListener(event, resetTimer));
      clearTimeout(logoutTimer);
    };
  }, []);

  useEffect(() => {
  const handleResize = () => {
    if (window.innerWidth < 768) {
      setCollapsed(true);
    } else {
      setCollapsed(false);
    }
  };
  window.addEventListener("resize", handleResize);
  handleResize(); // call initially
  return () => window.removeEventListener("resize", handleResize);
}, []);


  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };
  return (
    <>
      <Routes>
        <Route path="/" element={<Login />} />
      </Routes>

      {location.pathname !== "/" && (
        <Layout style={{ minHeight: "100vh" }}>
          {/* Header with Logout Button */}
          <Header style={{ background: "disk", padding: "0 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={toggleSidebar} 
              style={{ fontSize: "16px", color: "#fff" }}
            />
            
            <div style={{ textAlign: "left" }}>
              <img src={Logo} alt="Logo" style={{ width: "50px", height: "50px", marginRight: "20px" }} />
              <span className="hospital-title" style={{ color: "rgb(255 250 249)", fontSize: "20px", fontWeight: "bold" }}>
                St. Mary's Hospital
              </span>
            </div>
            <div style={{ flexGrow: 1, textAlign: "center" }}>
              <h3 style={{ color: "rgb(255 250 249)", margin: 0, fontSize: "18px" }}>
               {getCurrentTitle(menus, location.pathname) || "St. Mary's Hospital"}
              </h3>
            </div>
           
            <Button type="primary" danger onClick={handleLogout}>
              <LogoutOutlined /> {collapsed >= 750 && " Logout"}
            </Button>
          </Header>

          <Layout>
          
          <Sider
              collapsible
              collapsed={collapsed}
              breakpoint="md"
              trigger={null}
              collapsedWidth={0}
              style={{ background: "#001529" }}
            >
            <Menu
                theme="dark"
                mode="inline"
                selectedKeys={[location.pathname]}
                style={{ background: "#001529" }}
              >
                {menus.map((item) => {
                  if (item.submenus) {
                    return (
                      <Menu.SubMenu
                        key={item.path}
                        icon={iconMapper[item.icon]}
                        title={item.title}
                      >
                        {item.submenus.map((sub) => (
                          <Menu.Item key={sub.path} icon={iconMapper[sub.icon]}>
                            <NavLink to={sub.path} style={{ textDecoration: "none" }} onClick={() => {
                              if (window.innerWidth < 768) setCollapsed(true);
                            }}>
                              <span className="text-white">{sub.title}</span>
                            </NavLink>
                          </Menu.Item>
                        ))}
                      </Menu.SubMenu>
                    );
                  }

                  return (
                    <Menu.Item key={item.path} icon={iconMapper[item.icon]}>
                      <NavLink to={item.path} style={{ textDecoration: "none" }} onClick={() => {
                          if (window.innerWidth < 768) setCollapsed(true);
                        }}>
                        <span className="text-white">{item.title}</span>
                      </NavLink>
                    </Menu.Item>
                  );
                })}
              </Menu>
        </Sider>

            <Content style={{
              padding: "20px",
              background: "#f0f2f5",
              width: "100%",
              overflow: "auto",
            }}>
              <Routes>
                <Route path="/dashboard" element={<Dashboards />} />
                <Route path="/patient/add" element={<PatientSearch />} />
                <Route path="/Pharmacy/Bill_Add" element={<BillCreate />} />
                <Route path="/Pharmacy/Bill_Add_new" element={<BillCreateNew />} />
              </Routes>
            </Content>
          </Layout>
        </Layout>
      )}
    </>
  );
}

export default App;
