
import React from "react";
import styled from "styled-components";
import { menuItems } from "../../Utils/menuitems";
import { useAuth } from "../../Context/authContext";

function Navigation({ active, setActive }) {
    const { user, logout } = useAuth();
    return (
        <NavStyled>
            <div className="user-con">
                <div className="logo">
                    <i className="fa-solid fa-wallet"></i>
                </div>

                <div className="text">
                    <h2>SpendWise</h2>
                    <p>Personal Finance</p>
                </div>
            </div>

            <div className="menu-label">MAIN MENU</div>

            <ul className="menu-items">
                {menuItems.map((item) => (
                    <li key={item.id}>
                        <button
                            type="button"
                            onClick={() => setActive(item.id)}
                            className={active === item.id ? "active" : ""}
                            aria-current={active === item.id ? "page" : undefined}
                        >
                            {item.icon}
                            <span>{item.title}</span>
                        </button>
                    </li>
                ))}
            </ul>

            <div className="bottom-nav">

    <div className="account-info">
        <div className="avatar">
            {user?.name?.charAt(0).toUpperCase() || "U"}
        </div>

        <div className="account-text">
            <h4>{user?.name}</h4>
            <p>{user?.email}</p>
        </div>
    </div>

    <button
        type="button"
        className="logout-btn"
        onClick={logout}
    >
        <i className="fa-solid fa-right-from-bracket"></i>
        Sign Out
    </button>

    <div className="footer-text">
        <p>SpendWise v1.0</p>
        <span>Manage money smarter.</span>
    </div>

</div>
        </NavStyled>
    );
}

const NavStyled = styled.nav`
    padding: 2rem 1.25rem;
    width: 280px;
    flex-shrink: 0;
    height: 100%;
    background: #0F172A;
    border: 1px solid #1E293B;
    border-radius: 20px;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    overflow-y: auto;
    box-shadow: 0 4px 20px rgba(15, 23, 42, 0.12);

    .user-con {
        display: flex;
        align-items: center;
        gap: 0.9rem;
        padding-bottom: 1.5rem;
        border-bottom: 1px solid #334155;

        .logo {
            width: 48px;
            height: 48px;
            flex-shrink: 0;
            border-radius: 12px;
            background: #10B981;
            display: flex;
            align-items: center;
            justify-content: center;

            i {
                color: #FFFFFF;
                font-size: 1.4rem;
            }
        }

        h2 {
            color: #FFFFFF;
            font-size: 1.5rem;
            font-weight: 700;
            margin: 0;
        }

        p {
            color: #94A3B8;
            font-size: 0.85rem;
            margin-top: 4px;
        }
    }

    .menu-label {
        color: #94A3B8;
        font-size: 0.7rem;
        font-weight: 600;
        letter-spacing: 1.5px;
        padding-left: 0.8rem;
    }

    .menu-items {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 0.6rem;
        list-style: none;
        padding: 0;
        margin: 0;

        li {
            list-style: none;

            button {
                width: 100%;
                display: flex;
                align-items: center;
                gap: 1rem;
                padding: 0.9rem 1rem;
                border: none;
                border-radius: 10px;
                background: transparent;
                color: #CBD5E1;
                font-size: 0.95rem;
                font-family: inherit;
                font-weight: 500;
                text-align: left;
                cursor: pointer;
                transition: all 0.25s ease;

                i {
                    font-size: 1.2rem;
                    width: 24px;
                    color: #94A3B8;
                }

                &:hover {
                    background: #1E293B;
                    color: #FFFFFF;
                }

                &:focus-visible {
                    outline: 2px solid #34D399;
                    outline-offset: 2px;
                }
            }

            button.active {
                background: #047857;
                color: #FFFFFF;

                i {
                    color: #FFFFFF;
                }
            }
        }
    }
        .account-info {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 1rem;
}

.avatar {
    width: 40px;
    height: 40px;
    flex-shrink: 0;
    border-radius: 50%;
    background: #047857;
    color: #FFFFFF;
    display: grid;
    place-items: center;
    font-weight: 700;
}

.account-text {
    min-width: 0;

    h4 {
        color: #FFFFFF;
        font-size: 0.9rem;
        overflow-wrap: anywhere;
    }

    p {
        color: #94A3B8;
        font-size: 0.7rem;
        overflow-wrap: anywhere;
    }
}

.logout-btn {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    padding: 0.85rem;
    border: 1px solid #475569;
    border-radius: 10px;
    background: #1E293B;
    color: #FCA5A5;
    font: inherit;
    font-size: 0.9rem;
    cursor: pointer;
    margin-bottom: 1rem;

    &:hover {
        background: #7F1D1D;
        color: #FFFFFF;
    }
}

    .bottom-nav {
        border-top: 1px solid #334155;
        padding-top: 1.5rem;

        .footer-text {
            padding: 0.5rem;

            p {
                color: #CBD5E1;
                font-size: 0.85rem;
                font-weight: 600;
            }

            span {
                color: #94A3B8;
                font-size: 0.75rem;
            }
        }
    }
`;

export default Navigation;
