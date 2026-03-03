import React, { useState, useEffect, useRef, useContext } from "react";

import Paper from "@material-ui/core/Paper";
import Container from "@material-ui/core/Container";
import Grid from "@material-ui/core/Grid";
import MenuItem from "@material-ui/core/MenuItem";
import FormControl from "@material-ui/core/FormControl";
import InputLabel from "@material-ui/core/InputLabel";
import Select from "@material-ui/core/Select";
import TextField from "@material-ui/core/TextField";
import Typography from "@material-ui/core/Typography";
import Box from "@material-ui/core/Box";
import Table from "@material-ui/core/Table";
import TableBody from "@material-ui/core/TableBody";
import TableCell from "@material-ui/core/TableCell";
import TableContainer from "@material-ui/core/TableContainer";
import TableHead from "@material-ui/core/TableHead";
import TableRow from "@material-ui/core/TableRow";
import Chip from "@material-ui/core/Chip";
import CircularProgress from "@material-ui/core/CircularProgress";
import Avatar from "@material-ui/core/Avatar";

import DashboardIcon from '@material-ui/icons/Dashboard';

import { makeStyles } from "@material-ui/core/styles";
import { toast } from "react-toastify";

import ButtonWithSpinner from "../../components/ButtonWithSpinner";
import { isArray } from "lodash";

import useDashboard from "../../hooks/useDashboard";
import useCompanies from "../../hooks/useCompanies";

import { isEmpty } from "lodash";
import moment from "moment";
import api from "../../services/api";
import { getBackendUrl } from "../../config";
import { AuthContext } from "../../context/Auth/AuthContext";
import whatsappIcon from '../../assets/nopicture.png';

const backendUrl = getBackendUrl();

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
  headerIcon: {
    display: "none",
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
  filterTabs: {
    display: "flex",
    gap: "8px",
    marginBottom: "20px",
    borderBottom: "2px solid #f0f0f0",
    paddingBottom: "12px",
  },
  filterTab: {
    padding: "10px 24px",
    background: "transparent",
    border: "none",
    borderRadius: "8px 8px 0 0",
    fontSize: "14px",
    fontWeight: 600,
    color: "#666666",
    cursor: "pointer",
    transition: "all 0.3s ease",
    position: "relative",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    "&:hover": {
      background: "#f5f5f5",
      color: "#0D3999",
    },
  },
  filterTabActive: {
    background: "#0D3999",
    color: "#ffffff",
    boxShadow: "0 2px 8px rgba(13, 57, 153, 0.3)",
  },
  filterContent: {
    display: "none",
  },
  filterContentActive: {
    display: "block",
    animation: "$fadeIn 0.3s ease",
  },
  "@keyframes fadeIn": {
    from: { opacity: 0, transform: "translateY(-10px)" },
    to: { opacity: 1, transform: "translateY(0)" },
  },
  quickFilters: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
    gap: "12px",
  },
  quickFilterBtn: {
    padding: "16px 20px",
    background: "#f8f9fa",
    border: "2px solid #e0e0e0",
    borderRadius: "10px",
    fontSize: "14px",
    fontWeight: 600,
    color: "#333333",
    cursor: "pointer",
    transition: "all 0.3s ease",
    textAlign: "center",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "8px",
    "&:hover": {
      background: "#fff",
      borderColor: "#0D3999",
      transform: "translateY(-2px)",
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
    },
  },
  quickFilterBtnSelected: {
    background: "#0D3999",
    borderColor: "#0D3999",
    color: "#ffffff",
    boxShadow: "0 4px 12px rgba(13, 57, 153, 0.3)",
    "&:hover": {
      background: "#0D3999",
      borderColor: "#0D3999",
      color: "#ffffff",
    },
  },
  periodLabel: {
    fontSize: "12px",
    opacity: 0.8,
    fontWeight: 500,
  },
  customDatePicker: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr auto",
    gap: "20px",
    marginTop: "20px",
    alignItems: "end",
  },
  dateInputGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  dateLabel: {
    fontSize: "12px",
    fontWeight: 700,
    color: "#666666",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  applyFilterBtn: {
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
    "&:hover": {
      transform: "translateY(-2px)",
      boxShadow: "0 6px 20px rgba(13, 57, 153, 0.4)",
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
  attendantsHighlightSection: {
    marginBottom: "32px",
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
  pendingCard: {
    "& $cardIcon": {
      background: "rgba(251, 191, 36, 0.1)",
    },
  },
  activeCard: {
    "& $cardIcon": {
      background: "rgba(13, 57, 153, 0.1)",
    },
  },
  finishedCard: {
    "& $cardIcon": {
      background: "rgba(34, 197, 94, 0.1)",
    },
  },
  leadsCard: {
    "& $cardIcon": {
      background: "rgba(168, 85, 247, 0.1)",
    },
  },
  timeCard: {
    "& $cardIcon": {
      background: "rgba(236, 72, 153, 0.1)",
    },
  },
  contactsCard: {
    "& $cardIcon": {
      background: "rgba(59, 130, 246, 0.1)",
    },
  },
  filterButton: {
    padding: "10px 32px",
    background: "#0D3999",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.2s ease",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    boxShadow: "0 2px 6px rgba(13, 57, 153, 0.2)",
    textTransform: "none",
    height: "42px",
    minWidth: "120px",
    "&:hover": {
      background: "#0A2C7A",
      boxShadow: "0 4px 12px rgba(13, 57, 153, 0.3)",
      transform: "translateY(-1px)",
    },
    "&:active": {
      transform: "translateY(0)",
    },
  },
  formControl: {
    minWidth: "100%",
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
      },
      "&:hover fieldset": {
        borderColor: "#d0d0d0",
      },
      "&.Mui-focused fieldset": {
        borderColor: "#999999",
        boxShadow: "0 0 0 3px rgba(0, 0, 0, 0.05)",
      },
    },
    "& .MuiInputLabel-root": {
      fontSize: "13px",
      fontWeight: 600,
      color: "#666666",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    },
    "& .MuiSelect-select": {
      paddingTop: "10px",
      paddingBottom: "10px",
    },
  },
  textField: {
    width: "100%",
    "& .MuiOutlinedInput-root": {
      borderRadius: "8px",
      fontSize: "14px",
      color: "#333333",
      background: "#ffffff",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      transition: "all 0.2s ease",
      height: "42px",
      "& input": {
        padding: "10px 14px",
        height: "42px",
        boxSizing: "border-box",
      },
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
    "& .MuiInputLabel-outlined": {
      transform: "translate(14px, 12px) scale(1)",
      fontSize: "14px",
      "&.MuiInputLabel-shrink": {
        transform: "translate(14px, -6px) scale(0.75)",
      },
    },
  },
  tableCard: {
    background: "#ffffff",
    border: "1px solid #e0e0e0",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
  },
  tableHeading: {
    fontSize: "16px",
    fontWeight: 700,
    color: "#1a1a1a",
    marginBottom: "20px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  attendantsTable: {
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
  npsScore: {
    display: "inline-block",
    padding: "6px 14px",
    borderRadius: "8px",
    fontSize: "15px",
    fontWeight: 700,
  },
  npsExcellent: {
    background: "rgba(34, 197, 94, 0.15)",
    color: "#16a34a",
  },
  npsGood: {
    background: "rgba(59, 130, 246, 0.15)",
    color: "#2563eb",
  },
  npsPoor: {
    background: "rgba(239, 68, 68, 0.15)",
    color: "#dc2626",
  },
  statusTag: {
    display: "inline-block",
    padding: "4px 12px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: 600,
  },
  statusOnline: {
    background: "rgba(34, 197, 94, 0.1)",
    color: "#2e7d32",
    border: "1px solid rgba(34, 197, 94, 0.3)",
  },
  statusOffline: {
    background: "rgba(107, 114, 128, 0.1)",
    color: "#4b5563",
    border: "1px solid rgba(107, 114, 128, 0.3)",
  },
  performanceTag: {
    display: "inline-block",
    padding: "5px 14px",
    borderRadius: "6px",
    fontSize: "13px",
    fontWeight: 600,
  },
  performanceExcellent: {
    background: "rgba(34, 197, 94, 0.1)",
    color: "#16a34a",
    border: "1px solid rgba(34, 197, 94, 0.3)",
  },
  performanceGood: {
    background: "rgba(59, 130, 246, 0.1)",
    color: "#2563eb",
    border: "1px solid rgba(59, 130, 246, 0.3)",
  },
  performancePoor: {
    background: "rgba(239, 68, 68, 0.1)",
    color: "#dc2626",
    border: "1px solid rgba(239, 68, 68, 0.3)",
  },
  avatar: {
    width: 40,
    height: 40,
    marginRight: "12px",
  },
  avatarFallback: {
    backgroundColor: "#0D3999",
    color: "#ffffff",
    fontWeight: 600,
  },
  attendantNameContainer: {
    display: "flex",
    alignItems: "center",
  },
  loadingContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "200px",
  },
}));

const Dashboard = () => {
  const classes = useStyles();
  const [counters, setCounters] = useState({});
  const [attendants, setAttendants] = useState([]);
  const [activeTab, setActiveTab] = useState('quick');
  const [selectedQuickFilter, setSelectedQuickFilter] = useState(30);
  const [dateFrom, setDateFrom] = useState(moment().subtract(30, 'days').format("YYYY-MM-DD"));
  const [dateTo, setDateTo] = useState(moment().format("YYYY-MM-DD"));
  const [loading, setLoading] = useState(false);
  const { find } = useDashboard();
  const [attendantsPerformance, setAttendantsPerformance] = useState([]);
  const [totalContacts, setTotalContacts] = useState(0);
  const { user: loggedInUser } = useContext(AuthContext);

  const getTotalContacts = async () => {
    try {
      const { data } = await api.get("/contacts", { params: { searchParam: "" } });
      setTotalContacts(data.count || 0);
    } catch (error) {
      setTotalContacts(0);
    }
  };

  function formatTime(seconds) {
    if (!seconds || seconds === 0 || isNaN(seconds)) return "-";
    if (seconds < 60) return `${Math.round(seconds)}s`;
    if (seconds < 3600) {
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = Math.round(seconds % 60);
      return `${minutes}m ${remainingSeconds}s`;
    }
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  }

  useEffect(() => {
    setTimeout(() => fetchData(), 1000);
  }, []);

  async function handleChangePeriod(value) {
    setSelectedQuickFilter(value);
  }

  async function handleChangeFilterType(value) {
    setActiveTab(value);
  }

  const handleQuickFilter = (days) => {
    setSelectedQuickFilter(days);
    let params = {};
    let startDate, endDate;
    
    if (days === 'current') {
      startDate = moment().startOf('month').format("YYYY-MM-DD");
      endDate = moment().format("YYYY-MM-DD");
      params = { date_from: startDate, date_to: endDate };
    } else {
      startDate = moment().subtract(days, 'days').format("YYYY-MM-DD");
      endDate = moment().format("YYYY-MM-DD");
      params = { days: days };
    }
    
    // Atualiza os states de data
    setDateFrom(startDate);
    setDateTo(endDate);
    
    applyFilter(params, startDate, endDate);
  };

  const applyFilter = async (params, startDate, endDate) => {
    setLoading(true);
    
    // Use as datas passadas como parâmetro ou as do state
    const dateStart = startDate || dateFrom;
    const dateEnd = endDate || dateTo;
    
    try {
      const data = await find(params);
      const originalAttendants = isArray(data.attendants) ? data.attendants : [];
      let finalCounters = data.counters || {};
      
      // Tenta buscar o tempo médio dos tickets
      try {
        const reportResponse = await api.get('reports/tickets', { 
          params: { dateStartParam: dateStart, dateEndParam: dateEnd, page: 1, perPage: 1000 }
        });
        const tickets = reportResponse.data.items || [];
        
        if (tickets.length > 0) {
          const ticketsWithData = tickets.filter(t => 
            t.attendant_user && 
            t.closed_by_user && 
            t.createdAt && 
            t.updatedAt &&
            new Date(t.updatedAt) > new Date(t.createdAt)
          );
          
          if (ticketsWithData.length > 0) {
            const totalTime = ticketsWithData.reduce((acc, t) => {
              const timeInSeconds = (new Date(t.updatedAt) - new Date(t.createdAt)) / 1000;
              return acc + timeInSeconds;
            }, 0);
            finalCounters.avgSupportTime = Math.round(totalTime / ticketsWithData.length);
          }
        }
      } catch (e) {
        console.error("Erro ao buscar tempo médio:", e);
      }
      
      let attendantsWithImages = originalAttendants;
      try {
        const usersResponse = await api.get('/users');
        const users = usersResponse.data.users || [];
        attendantsWithImages = originalAttendants.map(att => {
          const user = users.find(u => u.id === att.id);
          return user ? { ...att, profileImage: user.profileImage, email: user.email, companyId: user.companyId } : att;
        });
      } catch (e) {}
      
      setCounters(finalCounters);
      setAttendants(attendantsWithImages);
      updatePerformanceData(attendantsWithImages);
      await getTotalContacts();
      toast.success("Filtro aplicado com sucesso!");
    } catch (error) {
      toast.error("Erro ao carregar dados do dashboard");
      console.error("Erro no applyFilter:", error);
    }
    setLoading(false);
  };

  async function fetchData() {
    setLoading(true);
    let params = {};
    
    if (!isEmpty(dateFrom) && moment(dateFrom).isValid()) {
      params = { ...params, date_from: moment(dateFrom).format("YYYY-MM-DD") };
    }
    
    if (!isEmpty(dateTo) && moment(dateTo).isValid()) {
      params = { ...params, date_to: moment(dateTo).format("YYYY-MM-DD") };
    }
    
    if (Object.keys(params).length === 0) {
      toast.error("Parametrize o filtro");
      setLoading(false);
      return;
    }
    
    try {
      const data = await find(params);
      const originalAttendants = isArray(data.attendants) ? data.attendants : [];
      let finalCounters = data.counters || {};
      
      // Tenta buscar o tempo médio dos tickets
      try {
        const reportResponse = await api.get('reports/tickets', { 
          params: { dateStartParam: dateFrom, dateEndParam: dateTo, page: 1, perPage: 1000 }
        });
        const tickets = reportResponse.data.items || [];
        
        if (tickets.length > 0) {
          const ticketsWithData = tickets.filter(t => 
            t.attendant_user && 
            t.closed_by_user && 
            t.createdAt && 
            t.updatedAt &&
            new Date(t.updatedAt) > new Date(t.createdAt)
          );
          
          if (ticketsWithData.length > 0) {
            const totalTime = ticketsWithData.reduce((acc, t) => {
              const timeInSeconds = (new Date(t.updatedAt) - new Date(t.createdAt)) / 1000;
              return acc + timeInSeconds;
            }, 0);
            finalCounters.avgSupportTime = Math.round(totalTime / ticketsWithData.length);
          }
        }
      } catch (e) {
        console.error("Erro ao buscar tempo médio:", e);
      }
      
      let attendantsWithImages = originalAttendants;
      try {
        const usersResponse = await api.get('/users');
        const users = usersResponse.data.users || [];
        attendantsWithImages = originalAttendants.map(att => {
          const user = users.find(u => u.id === att.id);
          return user ? { ...att, profileImage: user.profileImage, email: user.email, companyId: user.companyId } : att;
        });
      } catch (e) {}
      
      setCounters(finalCounters);
      setAttendants(attendantsWithImages);
      updatePerformanceData(attendantsWithImages);
      await getTotalContacts();
    } catch (error) {
      toast.error("Erro ao carregar dados do dashboard");
      console.error("Erro no fetchData:", error);
    }
    setLoading(false);
  }

  // CORREÇÃO AQUI: Mudando a URL do avatar
  const renderProfileImage = (attendant) => {
    if (attendant.profileImage) {
      // Usando o padrão correto: /public/avatar/
      return <Avatar src={`${backendUrl}/public/avatar/${attendant.profileImage}`} alt={attendant.name} className={classes.avatar} />;
    }
    return <Avatar className={`${classes.avatar} ${classes.avatarFallback}`}>{getInitials(attendant.name)}</Avatar>;
  };

  function updatePerformanceData(attendantsData) {
    if (!attendantsData || attendantsData.length === 0) {
      setAttendantsPerformance([]);
      return;
    }
    const performanceData = attendantsData.map(att => {
      const avgRating = parseFloat(att.avgRating) || parseFloat(att.rating) || 0;
      let performance = "Sem avaliações";
      if (avgRating > 9) performance = "Excelente";
      else if (avgRating > 7) performance = "Bom";
      else if (avgRating > 5) performance = "Regular";
      else if (avgRating > 0) performance = "Ruim";
      let status = "Offline";
      if (att.isOnline === true || att.isOnline === 1 || att.online === true || att.online === 1 || att.status === "online") {
        status = "Online";
      }
      return {
        id: att.id,
        name: att.name || `Atendente ${att.id}`,
        email: att.email || "",
        profileImage: att.profileImage,
        companyId: att.companyId,
        avgRating: avgRating > 0 ? avgRating.toFixed(1) : "-",
        status: status,
        performance: performance
      };
    });
    setAttendantsPerformance(performanceData);
  }

  function getPerformanceClass(performance) {
    if (performance === "Excelente") return `${classes.performanceTag} ${classes.performanceExcellent}`;
    if (performance === "Bom") return `${classes.performanceTag} ${classes.performanceGood}`;
    return `${classes.performanceTag} ${classes.performancePoor}`;
  }

  const getInitials = (name) => {
    if (!name) return "?";
    const names = name.split(" ");
    if (names.length >= 2) return `${names[0][0]}${names[1][0]}`.toUpperCase();
    return name.substring(0, 2).toUpperCase();
  };

  const getNPSClass = (rating) => {
    const rate = parseFloat(rating);
    if (isNaN(rate) || rating === "-") return classes.npsPoor;
    if (rate > 7) return classes.npsExcellent;
    if (rate > 5) return classes.npsGood;
    return classes.npsPoor;
  };

  const getIconSVG = (iconType, color, size = "22") => {
    const icons = {
      pending: (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" />
          <path d="M12 6V12L16 14" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </svg>
      ),
      active: (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      completed: (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M22 11.08V12C21.9988 14.1564 21.3005 16.2547 20.0093 17.9818C18.7182 19.7088 16.9033 20.9725 14.8354 21.5839C12.7674 22.1953 10.5573 22.1219 8.53447 21.3746C6.51168 20.6273 4.78465 19.2461 3.61096 17.4371C2.43727 15.628 1.87979 13.4881 2.02168 11.3363C2.16356 9.18455 2.99721 7.13631 4.39828 5.49706C5.79935 3.85781 7.69279 2.71537 9.79619 2.24013C11.8996 1.7649 14.1003 1.98232 16.07 2.85999" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M22 4L12 14.01L9 11.01" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      leads: (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M16 21V19C16 17.9391 15.5786 16.9217 14.8284 16.1716C14.0783 15.4214 13.0609 15 12 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="8.5" cy="7" r="4" stroke={color} strokeWidth="2" />
          <path d="M20 8V14M23 11H17" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      contacts: (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="9" cy="7" r="4" stroke={color} strokeWidth="2" />
          <path d="M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89318 18.7122 8.75608 18.1676 9.45769C17.623 10.1593 16.8604 10.6597 16 10.88" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      time: (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" />
          <path d="M12 6V12L16 14" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    };
    return icons[iconType] || icons.pending;
  };

  const SimpleCard = ({ icon, title, value, cardClass, loading, backgroundIcon, iconColor }) => (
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
      <div className={classes.cardValue}>{loading ? <CircularProgress size={24} /> : value}</div>
    </div>
  );

  function renderFilters() {
    return (
      <div>
        <div className={classes.filterTabs}>
          <button 
            className={`${classes.filterTab} ${activeTab === 'quick' ? classes.filterTabActive : ''}`}
            onClick={() => setActiveTab('quick')}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }}>
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
              <path d="M12 6V12L16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            Filtros Rápidos
          </button>
          <button 
            className={`${classes.filterTab} ${activeTab === 'custom' ? classes.filterTabActive : ''}`}
            onClick={() => setActiveTab('custom')}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }}>
              <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
              <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2" />
            </svg>
            Personalizado
          </button>
        </div>

        <div className={`${classes.filterContent} ${activeTab === 'quick' ? classes.filterContentActive : ''}`}>
          <div className={classes.quickFilters}>
            <button 
              className={`${classes.quickFilterBtn} ${selectedQuickFilter === 7 ? classes.quickFilterBtnSelected : ''}`}
              onClick={() => handleQuickFilter(7)}
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" style={{ marginBottom: "4px" }}>
                <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
                <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2" />
                <text x="12" y="17" textAnchor="middle" fill="currentColor" fontSize="8" fontWeight="bold">7</text>
              </svg>
              <div>7 dias</div>
              <div className={classes.periodLabel}>Última semana</div>
            </button>

            <button 
              className={`${classes.quickFilterBtn} ${selectedQuickFilter === 15 ? classes.quickFilterBtnSelected : ''}`}
              onClick={() => handleQuickFilter(15)}
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" style={{ marginBottom: "4px" }}>
                <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
                <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2" />
                <text x="12" y="17" textAnchor="middle" fill="currentColor" fontSize="7" fontWeight="bold">15</text>
              </svg>
              <div>15 dias</div>
              <div className={classes.periodLabel}>Últimas 2 semanas</div>
            </button>

            <button 
              className={`${classes.quickFilterBtn} ${selectedQuickFilter === 30 ? classes.quickFilterBtnSelected : ''}`}
              onClick={() => handleQuickFilter(30)}
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" style={{ marginBottom: "4px" }}>
                <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
                <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2" />
                <text x="12" y="17" textAnchor="middle" fill="currentColor" fontSize="7" fontWeight="bold">30</text>
              </svg>
              <div>30 dias</div>
              <div className={classes.periodLabel}>Último mês</div>
            </button>

            <button 
              className={`${classes.quickFilterBtn} ${selectedQuickFilter === 'current' ? classes.quickFilterBtnSelected : ''}`}
              onClick={() => handleQuickFilter('current')}
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" style={{ marginBottom: "4px" }}>
                <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
                <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2" />
                <circle cx="8" cy="14" r="1.5" fill="currentColor" />
                <circle cx="12" cy="14" r="1.5" fill="currentColor" />
                <circle cx="16" cy="14" r="1.5" fill="currentColor" />
                <circle cx="8" cy="18" r="1.5" fill="currentColor" />
                <circle cx="12" cy="18" r="1.5" fill="currentColor" />
              </svg>
              <div>Mês atual</div>
              <div className={classes.periodLabel}>Do dia 1 até hoje</div>
            </button>
          </div>
        </div>

        <div className={`${classes.filterContent} ${activeTab === 'custom' ? classes.filterContentActive : ''}`}>
          <div className={classes.customDatePicker}>
            <div className={classes.dateInputGroup}>
              <label className={classes.dateLabel}>Data de Início</label>
              <TextField 
                type="date" 
                value={dateFrom} 
                onChange={(e) => setDateFrom(e.target.value)} 
                className={classes.textField} 
                variant="outlined"
                InputLabelProps={{ shrink: true }}
              />
            </div>
            <div className={classes.dateInputGroup}>
              <label className={classes.dateLabel}>Data Final</label>
              <TextField 
                type="date" 
                value={dateTo} 
                onChange={(e) => setDateTo(e.target.value)} 
                className={classes.textField} 
                variant="outlined"
                InputLabelProps={{ shrink: true }}
              />
            </div>
            <ButtonWithSpinner
              loading={loading}
              onClick={fetchData}
              className={classes.applyFilterBtn}
              variant="contained"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M22 11.08V12C21.9988 14.1564 21.3005 16.2547 20.0093 17.9818C18.7182 19.7088 16.9033 20.9725 14.8354 21.5839C12.7674 22.1953 10.5573 22.1219 8.53447 21.3746C6.51168 20.6273 4.78465 19.2461 3.61096 17.4371C2.43727 15.628 1.87979 13.4881 2.02168 11.3363C2.16356 9.18455 2.99721 7.13631 4.39828 5.49706C5.79935 3.85781 7.69279 2.71537 9.79619 2.24013C11.8996 1.7649 14.1003 1.98232 16.07 2.85999" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M22 4L12 14.01L9 11.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Aplicar Filtro
            </ButtonWithSpinner>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: "#f5f5f5", minHeight: "100vh", fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <header className={classes.header}>
        <div className={classes.headerContent}>
          <div className={classes.headerText}>
            <Typography className={classes.headerTitle}>
              Painel de Atendimento
            </Typography>
            <Typography className={classes.headerSubtitle}>
              Visão geral dos atendimentos em tempo real
            </Typography>
          </div>
          <div className={classes.headerDate}>
            {new Date().toLocaleDateString('pt-BR', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            }).replace(/^\w/, c => c.toUpperCase())}
          </div>
        </div>
      </header>

      <main className={classes.container} style={{ position: "relative", zIndex: 1 }}>
        
        <div className={classes.filtersSection}>
          {renderFilters()}
        </div>

        <div className={classes.metricsSection}>
          <div className={classes.sectionTitle}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle", marginRight: "8px" }}>
              <rect x="3" y="3" width="7" height="7" stroke="#0D3999" strokeWidth="2" fill="none" />
              <rect x="14" y="3" width="7" height="7" stroke="#0D3999" strokeWidth="2" fill="none" />
              <rect x="3" y="14" width="7" height="7" stroke="#0D3999" strokeWidth="2" fill="none" />
              <rect x="14" y="14" width="7" height="7" stroke="#0D3999" strokeWidth="2" fill="none" />
            </svg>
            Indicadores Principais
          </div>
          <Grid container spacing={2}>
            <Grid item xs={6} sm={4} md={3} lg={2}>
              <SimpleCard 
                icon="pending"
                backgroundIcon="pending"
                title="Chats Pendentes" 
                value={counters.supportPending || 0} 
                cardClass={classes.pendingCard} 
                loading={loading}
                iconColor="#f59e0b"
              />
            </Grid>
            <Grid item xs={6} sm={4} md={3} lg={2}>
              <SimpleCard 
                icon="active"
                backgroundIcon="active"
                title="Chats Ativos" 
                value={counters.supportHappening || 0} 
                cardClass={classes.activeCard} 
                loading={loading}
                iconColor="#0D3999"
              />
            </Grid>
            <Grid item xs={6} sm={4} md={3} lg={2}>
              <SimpleCard 
                icon="completed"
                backgroundIcon="completed"
                title="Chats Concluídos" 
                value={counters.supportFinished || 0} 
                cardClass={classes.finishedCard} 
                loading={loading}
                iconColor="#16a34a"
              />
            </Grid>
            <Grid item xs={6} sm={4} md={3} lg={2}>
              <SimpleCard 
                icon="leads"
                backgroundIcon="leads"
                title="Leads" 
                value={counters.leads || 0} 
                cardClass={classes.leadsCard} 
                loading={loading}
                iconColor="#a855f7"
              />
            </Grid>
            <Grid item xs={6} sm={4} md={3} lg={2}>
              <SimpleCard 
                icon="contacts"
                backgroundIcon="contacts"
                title="Total de Contatos" 
                value={totalContacts || 0} 
                cardClass={classes.contactsCard} 
                loading={loading}
                iconColor="#3b82f6"
              />
            </Grid>
            <Grid item xs={6} sm={4} md={3} lg={2}>
              <SimpleCard 
                icon="time"
                backgroundIcon="time"
                title="Tempo Médio" 
                value={formatTime(counters.avgSupportTime || 0)} 
                cardClass={classes.timeCard} 
                loading={loading}
                iconColor="#ec4899"
              />
            </Grid>
          </Grid>
        </div>

        <div className={classes.attendantsHighlightSection}>
          <div className={classes.sectionTitle}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle", marginRight: "8px" }}>
              <path d="M9 19V6L16 12L9 19Z" fill="#0D3999" />
              <rect x="5" y="6" width="2" height="13" fill="#0D3999" />
            </svg>
            Desempenho dos Atendentes
          </div>
          <div className={classes.tableCard}>
            {loading ? (
              <div className={classes.loadingContainer}><CircularProgress size={40} /></div>
            ) : (
              <Table className={classes.attendantsTable}>
                <TableHead>
                  <TableRow>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                          <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="#666666" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          <circle cx="12" cy="7" r="4" stroke="#666666" strokeWidth="2" />
                        </svg>
                        <span>Atendente</span>
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      <Box display="flex" alignItems="center" justifyContent="center" gap={1}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                          <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" stroke="#666666" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <span>Avaliação NPS</span>
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      <Box display="flex" alignItems="center" justifyContent="center" gap={1}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                          <circle cx="12" cy="12" r="10" stroke="#666666" strokeWidth="2" />
                          <circle cx="12" cy="12" r="3" fill="#666666" />
                        </svg>
                        <span>Status</span>
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      <Box display="flex" alignItems="center" justifyContent="center" gap={1}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                          <path d="M22 12H18L15 21L9 3L6 12H2" stroke="#666666" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <span>Performance</span>
                      </Box>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {attendantsPerformance.length > 0 ? (
                    attendantsPerformance.map((att, idx) => (
                      <TableRow key={idx}>
                        <TableCell>
                          <div className={classes.attendantNameContainer}>
                            {renderProfileImage(att)}
                            <div>
                              <strong>{att.name}</strong>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell align="center">
                          <span className={`${classes.npsScore} ${getNPSClass(att.avgRating)}`}>{att.avgRating}</span>
                        </TableCell>
                        <TableCell align="center">
                          <span className={`${classes.statusTag} ${att.status === "Online" ? classes.statusOnline : classes.statusOffline}`}>{att.status}</span>
                        </TableCell>
                        <TableCell align="center">
                          <span className={getPerformanceClass(att.performance)}>{att.performance}</span>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} align="center" style={{ padding: "48px" }}>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" style={{ marginBottom: "12px" }}>
                            <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="#d2d0ce" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            <circle cx="12" cy="7" r="4" stroke="#d2d0ce" strokeWidth="2" />
                          </svg>
                          <strong>{loading ? "Carregando dados..." : "Nenhum atendente encontrado"}</strong>
                          {!loading && <p style={{ color: "#666666", fontSize: "14px", marginTop: "8px" }}>Ajuste os filtros ou verifique o período selecionado</p>}
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;