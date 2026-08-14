export default function Dashboard() {
  const css = ` 
    @import url("https://fonts.googleapis.com/css2?family=Luckiest+Guy&display=swap");

    .logo {
      font-family: "Luckiest Guy", cursive;
      font-size: 3vw;
      display: flex;
      justify-content: center;
      align-items: center;
      flex-wrap: wrap;
      position: relative;
      z-index: 1;
      opacity: 0;
      animation: slideIn 1s ease-in-out forwards;
      gap: 5px;
      text-align: center;
      min-height: 20vh;
    }

    .CompanyName {
      background: linear-gradient(90deg, #3bd1d3, #7b81ec);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      display: inline-block;
    }

    @keyframes slideIn {
      from {
        transform: translateY(50px);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }

    /* Responsive Styles */
    @media (max-width: 1024px) {
      .logo {
        font-size: 6vw;
      }
    }

    @media (max-width: 768px) {
      .logo {
        font-size: 9vw;
      }
    }

    @media (max-width: 480px) {
      .logo {
        font-size: 11vw;
        flex-direction: column;
      }
    }
  `;

  const CompanyName = localStorage.getItem('CompanyName') || "GRS SHOP";

  return (
    <>
      <style>{css}</style>
      <div className="">
        <div className="logo">
          <span className="CompanyName">{CompanyName}</span>
        </div>
      </div>
    </>
  );
}
