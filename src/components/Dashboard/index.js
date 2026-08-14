import React from 'react';
import { Divider } from 'antd';
import Cards from './Cards';
import ChartsAndDatas from './ChartsAndDatas';
// import Menu from './Models';

export default function Dashboard() {
  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600&display=swap');

    body {
      margin: 0;
      font-family: 'Poppins', sans-serif;
      background-image: url('https://wallpaperxyz.com/wp-content/uploads/Picture-Website-Wallpaper-FHD-Free-Download-Laptop-Desktop-Macbook-2510-Wallpaperxyz.com-6.jpg');
      background-size: cover;
      background-position: center;
      background-attachment: fixed;
      background-repeat: no-repeat;
    }

    .blur-background {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.6);
      backdrop-filter: blur(5px);
      z-index: -1;
    }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="blur-background"></div>

      <div className="">
        <Cards />
        <ChartsAndDatas />
        <Divider dashed style={{ borderColor: '#1677ff' }} />
      </div>
    </>
  );
}
