import React, { useState, useEffect, useReducer, useContext } from "react";
import { toast } from "react-toastify";
import { useHistory } from "react-router-dom";
import { makeStyles } from "@material-ui/core/styles";
import Paper from "@material-ui/core/Paper";
import Button from "@material-ui/core/Button";
import Table from "@material-ui/core/Table";
import TableBody from "@material-ui/core/TableBody";
import TableCell from "@material-ui/core/TableCell";
import TableHead from "@material-ui/core/TableHead";
import TableRow from "@material-ui/core/TableRow";
import IconButton from "@material-ui/core/IconButton";
import SearchIcon from "@material-ui/icons/Search";
import TextField from "@material-ui/core/TextField";
import InputAdornment from "@material-ui/core/InputAdornment";
import Typography from "@material-ui/core/Typography";
import Box from "@material-ui/core/Box";
import Container from "@material-ui/core/Container";
import TableContainer from "@material-ui/core/TableContainer";
import Chip from "@material-ui/core/Chip";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import EditIcon from "@material-ui/icons/Edit";
import DescriptionIcon from "@material-ui/icons/Description";
import PlayCircleOutlineIcon from "@material-ui/icons/PlayCircleOutline";
import PauseCircleOutlineIcon from "@material-ui/icons/PauseCircleOutline";
import AnnouncementIcon from "@material-ui/icons/Announcement";
import FilterListIcon from "@material-ui/icons/FilterList";
import AddIcon from "@material-ui/icons/Add";
import TrendingUpIcon from "@material-ui/icons/TrendingUp";
import CheckCircleIcon from "@material-ui/icons/CheckCircle";
import HourglassEmptyIcon from "@material-ui/icons/HourglassEmpty";
import CancelIcon from "@material-ui/icons/Cancel";
import DoneAllIcon from "@material-ui/icons/DoneAll";
import ListAltIcon from "@material-ui/icons/ListAlt";
import WhatsAppIcon from "@material-ui/icons/WhatsApp";
import ScheduleIcon from "@material-ui/icons/Schedule";
import EventAvailableIcon from "@material-ui/icons/EventAvailable";
import VerifiedUserIcon from "@material-ui/icons/VerifiedUser";
import CircularProgress from "@material-ui/core/CircularProgress";
import { Grid } from "@material-ui/core";
import { isArray } from "lodash";

import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import TableRowSkeleton from "../../components/TableRowSkeleton";
import CampaignModal from "../../components/CampaignModal";
import ConfirmationModal from "../../components/ConfirmationModal";
import toastError from "../../errors/toastError";
import { useDate } from "../../hooks/useDate";
import { socketConnection } from "../../services/socket";
import usePlans from "../../hooks/usePlans";
import { AuthContext } from "../../context/Auth/AuthContext";

const reducer = (state, action) => {
  if (action.type === "LOAD_CAMPAIGNS") {
    const campaigns = action.payload;
    const newCampaigns = [];
    if (isArray(campaigns)) {
      campaigns.forEach((campaign) => {
        const campaignIndex = state.findIndex((u) => u.id === campaign.id);
        if (campaignIndex !== -1) {
          state[campaignIndex] = campaign;
        } else {
          newCampaigns.push(campaign);
        }
      });
    }
    return [...state, ...newCampaigns];
  }
  if (action.type === "UPDATE_CAMPAIGNS") {
    const campaign = action.payload;
    const campaignIndex = state.findIndex((u) => u.id === campaign.id);
    if (campaignIndex !== -1) {
      state[campaignIndex] = campaign;
      return [...state];
    } else {
      return [campaign, ...state];
    }
  }
  if (action.type === "DELETE_CAMPAIGN") {
    const campaignId = action.payload;
    const campaignIndex = state.findIndex((u) => u.id === campaignId);
    if (campaignIndex !== -1) {
      state.splice(campaignIndex, 1);
    }
    return [...state];
  }
  if (action.type === "RESET") {
    return [];
  }
};
/* PARTE 2/3 - ESTILOS (useStyles) */

const useStyles = makeStyles((theme) => ({
  container: {
    paddingTop: "32px",
    paddingBottom: "32px",
    maxWidth: "1600px",
    margin: "0 auto",
    padding: "32px 40px",
  },
  header: {
    background: "#ffffff",
    borderBottom: "3px solid #0D3999",
    padding: "20px 0",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
    width: "100%",
  },
  headerContent: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    maxWidth: "1600px",
    margin: "0 auto",
    padding: "0 40px",
    position: "relative",
    zIndex: 1,
  },
  headerText: {
    display: "flex",
    flexDirection: "column",
  },
  headerTitle: {
    fontWeight: 700,
    fontSize: "22px",
    color: "#1a1a1a",
    marginBottom: "2px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  headerSubtitle: {
    fontSize: "13px",
    color: "#666666",
    fontWeight: 500,
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  headerDate: {
    fontSize: "13px",
    color: "#666666",
    fontWeight: 500,
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  filtersSection: {
    background: "#ffffff",
    border: "1px solid #e0e0e0",
    borderRadius: "12px",
    padding: "24px",
    marginBottom: "24px",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
  },
  filtersTitle: {
    fontWeight: 700,
    fontSize: "16px",
    color: "#1a1a1a",
    marginBottom: "20px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  filtersGroup: {
    display: "flex",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  searchField: {
    flex: 1,
    minWidth: "300px",
    "& .MuiOutlinedInput-root": {
      borderRadius: "8px",
      fontSize: "14px",
      color: "#333333",
      background: "#ffffff",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      transition: "all 0.2s ease",
      height: "42px",
      "& fieldset": {
        borderColor: "#e0e0e0",
        borderWidth: "2px",
      },
      "&:hover fieldset": {
        borderColor: "#0D3999",
      },
      "&.Mui-focused fieldset": {
        borderColor: "#0D3999",
        boxShadow: "0 0 0 4px rgba(13, 57, 153, 0.1)",
      },
    },
  },
  addButton: {
    padding: "14px 32px",
    background: "linear-gradient(135deg, #0D3999 0%, #0A2C7A 100%)",
    color: "#ffffff",
    border: "none",
    borderRadius: "10px",
    fontSize: "15px",
    fontWeight: 700,
    cursor: "pointer",
    transition: "all 0.3s ease",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    boxShadow: "0 4px 12px rgba(13, 57, 153, 0.3)",
    height: "42px",
    whiteSpace: "nowrap",
    textTransform: "none",
    "&:hover": {
      transform: "translateY(-2px)",
      boxShadow: "0 6px 20px rgba(13, 57, 153, 0.4)",
      background: "linear-gradient(135deg, #0D3999 0%, #0A2C7A 100%)",
    },
    "&:active": {
      transform: "translateY(0)",
    },
  },
  metricsSection: {
    marginBottom: "32px",
  },
  sectionTitle: {
    fontWeight: 700,
    fontSize: "16px",
    color: "#1a1a1a",
    marginBottom: "20px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  modernCard: {
    background: "#ffffff",
    border: "1px solid #e0e0e0",
    borderRadius: "12px",
    padding: "24px 20px",
    transition: "all 0.3s ease",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
    position: "relative",
    overflow: "hidden",
    minHeight: "140px",
    cursor: "pointer",
    height: "100%",
    "&:hover": {
      boxShadow: "0 6px 20px rgba(0, 0, 0, 0.12)",
      transform: "translateY(-4px)",
      "& $cardBackgroundIcon": {
        transform: "translate(10px, -10px) scale(1.1)",
        opacity: 0.15,
      },
    },
  },
  cardBackgroundIcon: {
    position: "absolute",
    right: "-10px",
    bottom: "-10px",
    width: "120px",
    height: "120px",
    opacity: 0.08,
    transition: "all 0.4s ease",
    pointerEvents: "none",
    "& svg": {
      width: "100%",
      height: "100%",
    },
  },
  cardTop: {
    marginBottom: "16px",
  },
  cardIcon: {
    width: "44px",
    height: "44px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: "13px",
    fontWeight: 600,
    color: "#666666",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    marginBottom: "12px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  cardValue: {
    fontSize: "32px",
    fontWeight: 700,
    lineHeight: 1,
    color: "#1a1a1a",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  totalCard: {
    "& $cardIcon": {
      background: "rgba(13, 57, 153, 0.1)",
    },
  },
  activeCard: {
    "& $cardIcon": {
      background: "rgba(34, 197, 94, 0.1)",
    },
  },
  completedCard: {
    "& $cardIcon": {
      background: "rgba(168, 85, 247, 0.1)",
    },
  },
  cancelledCard: {
    "& $cardIcon": {
      background: "rgba(239, 68, 68, 0.1)",
    },
  },
  tableCard: {
    background: "#ffffff",
    border: "1px solid #e0e0e0",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
  },
  campaignsTable: {
    width: "100%",
    borderCollapse: "collapse",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    "& thead th": {
      padding: "12px 16px",
      textAlign: "left",
      fontSize: "12px",
      fontWeight: 700,
      color: "#666666",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
      background: "#f5f5f5",
      borderBottom: "2px solid #0D3999",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    },
    "& tbody td": {
      padding: "16px",
      fontSize: "14px",
      color: "#333333",
      borderBottom: "1px solid #e0e0e0",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    },
    "& tbody tr": {
      transition: "background 0.2s ease",
      "&:hover": {
        background: "#f9f9f9",
      },
    },
  },
  campaignName: {
    fontWeight: 500,
    color: "#323130",
    fontSize: "14px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  statusInactive: {
    display: "inline-block",
    padding: "5px 14px",
    borderRadius: "6px",
    fontSize: "13px",
    fontWeight: 600,
    background: "rgba(107, 114, 128, 0.1)",
    color: "#4b5563",
    border: "1px solid rgba(107, 114, 128, 0.3)",
  },
  statusScheduled: {
    display: "inline-block",
    padding: "5px 14px",
    borderRadius: "6px",
    fontSize: "13px",
    fontWeight: 600,
    background: "rgba(251, 191, 36, 0.1)",
    color: "#f59e0b",
    border: "1px solid rgba(251, 191, 36, 0.3)",
  },
  statusRunning: {
    display: "inline-block",
    padding: "5px 14px",
    borderRadius: "6px",
    fontSize: "13px",
    fontWeight: 600,
    background: "rgba(34, 197, 94, 0.1)",
    color: "#16a34a",
    border: "1px solid rgba(34, 197, 94, 0.3)",
  },
  statusCancelled: {
    display: "inline-block",
    padding: "5px 14px",
    borderRadius: "6px",
    fontSize: "13px",
    fontWeight: 600,
    background: "rgba(239, 68, 68, 0.1)",
    color: "#dc2626",
    border: "1px solid rgba(239, 68, 68, 0.3)",
  },
  statusCompleted: {
    display: "inline-block",
    padding: "5px 14px",
    borderRadius: "6px",
    fontSize: "13px",
    fontWeight: 600,
    background: "rgba(168, 85, 247, 0.1)",
    color: "#a855f7",
    border: "1px solid rgba(168, 85, 247, 0.3)",
  },
  contactListName: {
    color: "#0D3999",
    fontWeight: 500,
    fontSize: "13px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  whatsappName: {
    color: "#16a34a",
    fontWeight: 500,
    fontSize: "13px",
    display: "flex",
    alignItems: "center",
    gap: "4px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  scheduleDate: {
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    backgroundColor: "#f5f5f5",
    padding: "4px 12px",
    borderRadius: "6px",
    fontSize: "12px",
    color: "#666666",
    border: "1px solid #e0e0e0",
  },
  confirmationEnabled: {
    display: "inline-block",
    padding: "4px 12px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: 600,
    background: "rgba(34, 197, 94, 0.1)",
    color: "#2e7d32",
    border: "1px solid rgba(34, 197, 94, 0.3)",
  },
  confirmationDisabled: {
    display: "inline-block",
    padding: "4px 12px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: 600,
    background: "rgba(239, 68, 68, 0.1)",
    color: "#dc2626",
    border: "1px solid rgba(239, 68, 68, 0.3)",
  },
  actionButtons: {
    display: "flex",
    gap: "8px",
    justifyContent: "center",
  },
  playIcon: {
    color: "#16a34a",
    backgroundColor: "rgba(34, 197, 94, 0.1)",
    borderRadius: "4px",
    transition: "all 0.2s ease",
    "&:hover": {
      backgroundColor: "rgba(34, 197, 94, 0.2)",
      transform: "scale(1.1)",
    },
  },
  pauseIcon: {
    color: "#f59e0b",
    backgroundColor: "rgba(251, 191, 36, 0.1)",
    borderRadius: "4px",
    transition: "all 0.2s ease",
    "&:hover": {
      backgroundColor: "rgba(251, 191, 36, 0.2)",
      transform: "scale(1.1)",
    },
  },
  reportIcon: {
    color: "#0D3999",
    backgroundColor: "rgba(13, 57, 153, 0.1)",
    borderRadius: "4px",
    transition: "all 0.2s ease",
    "&:hover": {
      backgroundColor: "rgba(13, 57, 153, 0.2)",
      transform: "scale(1.1)",
    },
  },
  editIcon: {
    color: "#a855f7",
    backgroundColor: "rgba(168, 85, 247, 0.1)",
    borderRadius: "4px",
    transition: "all 0.2s ease",
    "&:hover": {
      backgroundColor: "rgba(168, 85, 247, 0.2)",
      transform: "scale(1.1)",
    },
  },
  deleteIcon: {
    color: "#dc2626",
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    borderRadius: "4px",
    transition: "all 0.2s ease",
    "&:hover": {
      backgroundColor: "rgba(239, 68, 68, 0.2)",
      transform: "scale(1.1)",
    },
  },
  loadingContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "200px",
  },
}));
/* PARTE 3/3 - COMPONENTE PRINCIPAL E FUNÇÕES */

const Campaigns = () => {
  const classes = useStyles();
  const history = useHistory();
  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [deletingCampaign, setDeletingCampaign] = useState(null);
  const [campaignModalOpen, setCampaignModalOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [searchParam, setSearchParam] = useState("");
  const [campaigns, dispatch] = useReducer(reducer, []);
  const { user } = useContext(AuthContext);
  const { datetimeToClient } = useDate();
  const { getPlanCompany } = usePlans();

  useEffect(() => {
    async function fetchData() {
      const companyId = user.companyId;
      const planConfigs = await getPlanCompany(undefined, companyId);
      if (!planConfigs.plan.useCampaigns) {
        toast.error("Esta empresa não possui permissão para acessar essa página! Estamos lhe redirecionando.");
        setTimeout(() => { history.push(`/`) }, 1000);
      }
    }
    fetchData();
  }, []);

  useEffect(() => {
    dispatch({ type: "RESET" });
    setPageNumber(1);
  }, [searchParam]);

  useEffect(() => {
    setLoading(true);
    const delayDebounceFn = setTimeout(() => { fetchCampaigns(); }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchParam, pageNumber]);

  useEffect(() => {
    const companyId = user.companyId;
    const socket = socketConnection({ companyId, userId: user.id });
    socket.on(`company-${companyId}-campaign`, (data) => {
      if (data.action === "update" || data.action === "create") {
        dispatch({ type: "UPDATE_CAMPAIGNS", payload: data.record });
      }
      if (data.action === "delete") {
        dispatch({ type: "DELETE_CAMPAIGN", payload: +data.id });
      }
    });
    return () => { socket.disconnect(); };
  }, []);

  const fetchCampaigns = async () => {
    try {
      const { data } = await api.get("/campaigns/", { params: { searchParam, pageNumber } });
      dispatch({ type: "LOAD_CAMPAIGNS", payload: data.records });
      setHasMore(data.hasMore);
      setLoading(false);
    } catch (err) {
      toastError(err);
    }
  };

  const handleOpenCampaignModal = () => {
    setSelectedCampaign(null);
    setCampaignModalOpen(true);
  };

  const handleCloseCampaignModal = () => {
    setSelectedCampaign(null);
    setCampaignModalOpen(false);
  };

  const handleSearch = (event) => {
    setSearchParam(event.target.value.toLowerCase());
  };

  const handleEditCampaign = (campaign) => {
    setSelectedCampaign(campaign);
    setCampaignModalOpen(true);
  };

  const handleDeleteCampaign = async (campaignId) => {
    try {
      await api.delete(`/campaigns/${campaignId}`);
      toast.success(i18n.t("campaigns.toasts.deleted"));
    } catch (err) {
      toastError(err);
    }
    setDeletingCampaign(null);
    setSearchParam("");
    setPageNumber(1);
  };

  const loadMore = () => {
    setPageNumber((prevState) => prevState + 1);
  };

  const handleScroll = (e) => {
    if (!hasMore || loading) return;
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollHeight - (scrollTop + 100) < clientHeight) {
      loadMore();
    }
  };

  const formatStatus = (val) => {
    switch (val) {
      case "INATIVA": return "Inativa";
      case "PROGRAMADA": return "Programada";
      case "EM_ANDAMENTO": return "Em Andamento";
      case "CANCELADA": return "Cancelada";
      case "FINALIZADA": return "Finalizada";
      default: return val;
    }
  };

  const getStatusChipClass = (status) => {
    switch(status) {
      case "INATIVA": return classes.statusInactive;
      case "PROGRAMADA": return classes.statusScheduled;
      case "EM_ANDAMENTO": return classes.statusRunning;
      case "CANCELADA": return classes.statusCancelled;
      case "FINALIZADA": return classes.statusCompleted;
      default: return classes.statusInactive;
    }
  };

  const getIconSVG = (iconType, color, size = "22") => {
    const icons = {
      total: (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      running: (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M22 12H18L15 21L9 3L6 12H2" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      completed: (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M22 11.08V12C21.9988 14.1564 21.3005 16.2547 20.0093 17.9818C18.7182 19.7088 16.9033 20.9725 14.8354 21.5839C12.7674 22.1953 10.5573 22.1219 8.53447 21.3746C6.51168 20.6273 4.78465 19.2461 3.61096 17.4371C2.43727 15.628 1.87979 13.4881 2.02168 11.3363C2.16356 9.18455 2.99721 7.13631 4.39828 5.49706C5.79935 3.85781 7.69279 2.71537 9.79619 2.24013C11.8996 1.7649 14.1003 1.98232 16.07 2.85999" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M22 4L12 14.01L9 11.01" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      cancelled: (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" />
          <line x1="15" y1="9" x2="9" y2="15" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <line x1="9" y1="9" x2="15" y2="15" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </svg>
      ),
    };
    return icons[iconType] || icons.total;
  };

  const cancelCampaign = async (campaign) => {
    try {
      await api.post(`/campaigns/${campaign.id}/cancel`);
      toast.success(i18n.t("campaigns.toasts.cancel"));
      setPageNumber(1);
      fetchCampaigns();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const restartCampaign = async (campaign) => {
    try {
      await api.post(`/campaigns/${campaign.id}/restart`);
      toast.success(i18n.t("campaigns.toasts.restart"));
      setPageNumber(1);
      fetchCampaigns();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const getCampaignStats = () => {
    const total = campaigns.length;
    const running = campaigns.filter(c => c.status === 'EM_ANDAMENTO').length;
    const completed = campaigns.filter(c => c.status === 'FINALIZADA').length;
    const cancelled = campaigns.filter(c => c.status === 'CANCELADA').length;
    return { total, running, completed, cancelled };
  };

  const stats = getCampaignStats();

  const SimpleCard = ({ icon, title, value, cardClass, iconColor, backgroundIcon }) => (
    <div className={`${classes.modernCard} ${cardClass}`}>
      <div className={classes.cardBackgroundIcon} style={{ color: iconColor }}>
        {getIconSVG(backgroundIcon, iconColor, "120")}
      </div>
      <div className={classes.cardTop}>
        <div className={classes.cardIcon}>
          {getIconSVG(icon, iconColor, "22")}
        </div>
      </div>
      <div className={classes.cardTitle}>{title}</div>
      <div className={classes.cardValue}>{value}</div>
    </div>
  );

  return (
    <div style={{ backgroundColor: "#f5f5f5", minHeight: "100vh", fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <header className={classes.header}>
        <div className={classes.headerContent}>
          <div className={classes.headerText}>
            <Typography className={classes.headerTitle}>Gestão de Campanhas</Typography>
            <Typography className={classes.headerSubtitle}>Crie, gerencie e monitore suas campanhas de marketing</Typography>
          </div>
          <div className={classes.headerDate}>
            {new Date().toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).replace(/^\w/, c => c.toUpperCase())}
          </div>
        </div>
      </header>

      <main className={classes.container} style={{ position: "relative", zIndex: 1 }}>
        <ConfirmationModal
          title={deletingCampaign && `${i18n.t("campaigns.confirmationModal.deleteTitle")} ${deletingCampaign.name}?`}
          open={confirmModalOpen}
          onClose={setConfirmModalOpen}
          onConfirm={() => handleDeleteCampaign(deletingCampaign.id)}
        >
          {i18n.t("campaigns.confirmationModal.deleteMessage")}
        </ConfirmationModal>
        
        <CampaignModal
          resetPagination={() => { setPageNumber(1); fetchCampaigns(); }}
          open={campaignModalOpen}
          onClose={handleCloseCampaignModal}
          campaignId={selectedCampaign && selectedCampaign.id}
        />

        <Paper className={classes.filtersSection} elevation={0}>
          <Typography className={classes.filtersTitle}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle" }}>
              <path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" stroke="#0D3999" strokeWidth="2" fill="none" />
            </svg>
            Buscar e Gerenciar Campanhas
          </Typography>
          
          <div className={classes.filtersGroup}>
            <TextField
              placeholder={i18n.t("campaigns.searchPlaceholder")}
              type="search"
              value={searchParam}
              onChange={handleSearch}
              className={classes.searchField}
              variant="outlined"
              size="small"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon style={{ color: "#666666" }} />
                  </InputAdornment>
                ),
              }}
            />
            
            <Button className={classes.addButton} variant="contained" onClick={handleOpenCampaignModal} disableElevation>
              <AddIcon />
              {i18n.t("campaigns.buttons.add")}
            </Button>
          </div>
        </Paper>

        <Box className={classes.metricsSection}>
          <Typography className={classes.sectionTitle}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle", marginRight: "8px" }}>
              <rect x="3" y="3" width="7" height="7" stroke="#0D3999" strokeWidth="2" fill="none" />
              <rect x="14" y="3" width="7" height="7" stroke="#0D3999" strokeWidth="2" fill="none" />
              <rect x="3" y="14" width="7" height="7" stroke="#0D3999" strokeWidth="2" fill="none" />
              <rect x="14" y="14" width="7" height="7" stroke="#0D3999" strokeWidth="2" fill="none" />
            </svg>
            Indicadores Principais
          </Typography>
          
          <Grid container spacing={2}>
            <Grid item xs={6} sm={4} md={3}>
              <SimpleCard icon="total" backgroundIcon="total" title="Total de Campanhas" value={stats.total} cardClass={classes.totalCard} iconColor="#0D3999" />
            </Grid>
            <Grid item xs={6} sm={4} md={3}>
              <SimpleCard icon="running" backgroundIcon="running" title="Em Andamento" value={stats.running} cardClass={classes.activeCard} iconColor="#16a34a" />
            </Grid>
            <Grid item xs={6} sm={4} md={3}>
              <SimpleCard icon="completed" backgroundIcon="completed" title="Finalizadas" value={stats.completed} cardClass={classes.completedCard} iconColor="#a855f7" />
            </Grid>
            <Grid item xs={6} sm={4} md={3}>
              <SimpleCard icon="cancelled" backgroundIcon="cancelled" title="Canceladas" value={stats.cancelled} cardClass={classes.cancelledCard} iconColor="#dc2626" />
            </Grid>
          </Grid>
        </Box>

        <Paper className={classes.tableCard} elevation={0}>
          <TableContainer style={{ maxHeight: 600, overflowY: "auto" }} onScroll={handleScroll}>
            <Table stickyHeader className={classes.campaignsTable}>
              <TableHead>
                <TableRow>
                  <TableCell><Box display="flex" alignItems="center"><AnnouncementIcon style={{ marginRight: 8, color: "#666666", fontSize: 18 }} />{i18n.t("campaigns.table.name")}</Box></TableCell>
                  <TableCell align="center"><Box display="flex" alignItems="center" justifyContent="center"><TrendingUpIcon style={{ marginRight: 8, color: "#666666", fontSize: 18 }} />{i18n.t("campaigns.table.status")}</Box></TableCell>
                  <TableCell align="center"><Box display="flex" alignItems="center" justifyContent="center"><ListAltIcon style={{ marginRight: 8, color: "#666666", fontSize: 18 }} />{i18n.t("campaigns.table.contactList")}</Box></TableCell>
                  <TableCell align="center"><Box display="flex" alignItems="center" justifyContent="center"><WhatsAppIcon style={{ marginRight: 8, color: "#666666", fontSize: 18 }} />{i18n.t("campaigns.table.whatsapp")}</Box></TableCell>
                  <TableCell align="center"><Box display="flex" alignItems="center" justifyContent="center"><ScheduleIcon style={{ marginRight: 8, color: "#666666", fontSize: 18 }} />{i18n.t("campaigns.table.scheduledAt")}</Box></TableCell>
                  <TableCell align="center"><Box display="flex" alignItems="center" justifyContent="center"><EventAvailableIcon style={{ marginRight: 8, color: "#666666", fontSize: 18 }} />{i18n.t("campaigns.table.completedAt")}</Box></TableCell>
                  <TableCell align="center"><Box display="flex" alignItems="center" justifyContent="center"><VerifiedUserIcon style={{ marginRight: 8, color: "#666666", fontSize: 18 }} />{i18n.t("campaigns.table.confirmation")}</Box></TableCell>
                  <TableCell align="center">{i18n.t("campaigns.table.actions")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {campaigns.map((campaign) => (
                  <TableRow key={campaign.id} hover>
                    <TableCell><Typography className={classes.campaignName}>{campaign.name}</Typography></TableCell>
                    <TableCell align="center"><span className={getStatusChipClass(campaign.status)}>{formatStatus(campaign.status)}</span></TableCell>
                    <TableCell align="center"><Typography className={classes.contactListName}>{campaign.contactListId ? campaign.contactList.name : "Não definida"}</Typography></TableCell>
                    <TableCell align="center"><Typography className={classes.whatsappName}><WhatsAppIcon style={{ fontSize: 16 }} />{campaign.whatsappId ? campaign.whatsapp.name : "Não definido"}</Typography></TableCell>
                    <TableCell align="center"><Typography className={classes.scheduleDate}>{campaign.scheduledAt ? datetimeToClient(campaign.scheduledAt) : "Sem agendamento"}</Typography></TableCell>
                    <TableCell align="center"><Typography className={classes.scheduleDate}>{campaign.completedAt ? datetimeToClient(campaign.completedAt) : "Não concluída"}</Typography></TableCell>
                    <TableCell align="center"><span className={campaign.confirmation ? classes.confirmationEnabled : classes.confirmationDisabled}>{campaign.confirmation ? "Habilitada" : "Desabilitada"}</span></TableCell>
                    <TableCell align="center">
                      <div className={classes.actionButtons}>
                        {campaign.status === "EM_ANDAMENTO" && (
                          <IconButton onClick={() => cancelCampaign(campaign)} title="Parar Campanha" size="small" className={classes.pauseIcon}>
                            <PauseCircleOutlineIcon fontSize="small" />
                          </IconButton>
                        )}
                        {campaign.status === "CANCELADA" && (
                          <IconButton onClick={() => restartCampaign(campaign)} title="Reiniciar Campanha" size="small" className={classes.playIcon}>
                            <PlayCircleOutlineIcon fontSize="small" />
                          </IconButton>
                        )}
                        <IconButton onClick={() => history.push(`/campaign/${campaign.id}/report`)} size="small" className={classes.reportIcon} title="Ver Relatório">
                          <DescriptionIcon fontSize="small" />
                        </IconButton>
                        <IconButton size="small" onClick={() => handleEditCampaign(campaign)} className={classes.editIcon} title="Editar">
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton size="small" onClick={() => { setConfirmModalOpen(true); setDeletingCampaign(campaign); }} className={classes.deleteIcon} title="Deletar">
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {loading && <TableRowSkeleton columns={8} />}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </main>
    </div>
  );
};

export default Campaigns;