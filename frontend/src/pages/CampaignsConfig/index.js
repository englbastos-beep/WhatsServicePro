import React, { useEffect, useState, useContext } from "react";
import { useHistory } from "react-router-dom";
import { makeStyles } from "@material-ui/core/styles";
import Paper from "@material-ui/core/Paper";
import { toast } from "react-toastify";
import api from "../../services/api";
import usePlans from "../../hooks/usePlans";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import {
  Box,
  Button,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Typography,
  Container,
  CircularProgress,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  IconButton,
  Collapse,
  TableContainer,
} from "@material-ui/core";
import ConfirmationModal from "../../components/ConfirmationModal";

// Ícones
import SettingsIcon from '@material-ui/icons/Settings';
import TimerIcon from '@material-ui/icons/Timer';
import SaveIcon from '@material-ui/icons/Save';
import DataUsageIcon from '@material-ui/icons/DataUsage';
import TuneIcon from '@material-ui/icons/Tune';
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import CodeIcon from '@material-ui/icons/Code';
import AddIcon from '@material-ui/icons/Add';
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
import ExpandLessIcon from '@material-ui/icons/ExpandLess';
import TrendingUpIcon from "@material-ui/icons/TrendingUp";

import { AuthContext } from "../../context/Auth/AuthContext";

const initialSettings = {
  messageInterval: 20,
  longerIntervalAfter: 20,
  greaterInterval: 60,
  variables: [],
};
const useStyles = makeStyles((theme) => ({
  container: {
    paddingTop: "32px",
    paddingBottom: "32px",
    maxWidth: "1600px",
    margin: "0 auto",
    padding: "32px 40px",
  },
  mainContainer: {
    backgroundColor: "#f5f5f5",
    minHeight: "100vh",
    position: "relative",
  },
  header: {
    background: "#ffffff",
    borderBottom: "3px solid #0D3999",
    padding: "20px 0",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
    width: "100%",
    marginBottom: "32px",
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
  headerIcon: {
    display: "none",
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
  intervalCard: {
    "& $cardIcon": {
      background: "rgba(13, 57, 153, 0.1)",
    },
  },
  performanceCard: {
    "& $cardIcon": {
      background: "rgba(34, 197, 94, 0.1)",
    },
  },
  settingsCard: {
    "& $cardIcon": {
      background: "rgba(168, 85, 247, 0.1)",
    },
  },
  variableCard: {
    "& $cardIcon": {
      background: "rgba(251, 191, 36, 0.1)",
    },
  },
  modernFormControl: {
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
    "& .MuiInputLabel-root": {
      color: "#666666",
      fontWeight: 600,
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      "&.Mui-focused": {
        color: "#0D3999",
      },
    },
  },
  modernTextField: {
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
    "& .MuiInputLabel-root": {
      color: "#666666",
      fontWeight: 600,
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      "&.Mui-focused": {
        color: "#0D3999",
      },
    },
  },
  successButton: {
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
    "&:disabled": {
      background: "#e0e0e0",
      color: "#666666",
      boxShadow: "none",
      cursor: "not-allowed",
    },
  },
  secondaryButton: {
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
  cancelButton: {
    padding: "14px 32px",
    background: "#666666",
    color: "#ffffff",
    border: "none",
    borderRadius: "10px",
    fontSize: "15px",
    fontWeight: 700,
    cursor: "pointer",
    transition: "all 0.3s ease",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)",
    height: "42px",
    whiteSpace: "nowrap",
    textTransform: "none",
    "&:hover": {
      transform: "translateY(-2px)",
      boxShadow: "0 6px 20px rgba(0, 0, 0, 0.3)",
      background: "#555555",
    },
    "&:active": {
      transform: "translateY(0)",
    },
  },
  tableCard: {
    background: "#ffffff",
    border: "1px solid #e0e0e0",
    borderRadius: "12px",
    padding: "0",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
    overflow: "hidden",
  },
  variablesTable: {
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
  variableKey: {
    fontFamily: "monospace",
    backgroundColor: "#f5f5f5",
    padding: "4px 12px",
    borderRadius: "6px",
    color: "#0D3999",
    fontWeight: 600,
    fontSize: "13px",
    border: "1px solid #e0e0e0",
  },
  expandButton: {
    backgroundColor: "transparent",
    color: "#666666",
    border: "none",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    cursor: "pointer",
    fontWeight: 600,
    padding: "8px 16px",
    borderRadius: "8px",
    transition: "all 0.2s ease",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    fontSize: "14px",
    "&:hover": {
      color: "#0D3999",
      backgroundColor: "#f5f5f5",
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
  textRight: {
    textAlign: "right",
  },
}));
const CampaignsConfig = () => {
  const classes = useStyles();
  const history = useHistory();
  const [settings, setSettings] = useState(initialSettings);
  const [loading, setLoading] = useState(false);
  const [showVariablesForm, setShowVariablesForm] = useState(false);
  const [showVariablesSection, setShowVariablesSection] = useState(false);
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [selectedKey, setSelectedKey] = useState(null);
  const [variable, setVariable] = useState({ key: "", value: "" });
  const { user } = useContext(AuthContext);
  const { getPlanCompany } = usePlans();

  useEffect(() => {
    async function fetchData() {
      try {
        if (!user?.companyId) return;
        const companyId = user.companyId;
        const planConfigs = await getPlanCompany(undefined, companyId);
        if (!planConfigs?.plan?.useCampaigns) {
          toast.error("Esta empresa não possui permissão para acessar essa página! Estamos lhe redirecionando.");
          setTimeout(() => { history.push("/"); }, 1000);
        }
      } catch (error) {
        console.error("Erro ao verificar plano:", error);
        toastError(error);
      }
    }
    fetchData();
  }, [user, history, getPlanCompany]);

  useEffect(() => {
    const loadSettings = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/campaign-settings");
        const settingsList = [];
        if (Array.isArray(data) && data.length > 0) {
          data.forEach((item) => {
            settingsList.push([item.key, JSON.parse(item.value)]);
          });
          const loadedSettings = Object.fromEntries(settingsList);
          setSettings({ ...initialSettings, ...loadedSettings });
        }
      } catch (error) {
        console.error("Erro ao carregar configurações:", error);
        toastError(error);
      } finally {
        setLoading(false);
      }
    };
    loadSettings();
  }, []);

  const handleOnChangeSettings = (e) => {
    const changedProp = {};
    changedProp[e.target.name] = e.target.value;
    setSettings((prev) => ({ ...prev, ...changedProp }));
  };

  const handleOnChangeVariable = (e) => {
    if (e.target.value !== null) {
      const changedProp = {};
      changedProp[e.target.name] = e.target.value;
      setVariable((prev) => ({ ...prev, ...changedProp }));
    }
  };

  const addVariable = async () => {
    if (!variable.key.trim() || !variable.value.trim()) {
      toast.error("Por favor, preencha tanto o atalho quanto o conteúdo da variável.");
      return;
    }
    const variablesExists = settings.variables.filter((v) => v.key === variable.key.trim());
    if (variablesExists.length > 0) {
      toast.error("Já existe uma variável com este atalho!");
      return;
    }
    try {
      const newVariable = { key: variable.key.trim(), value: variable.value.trim() };
      const updatedVariables = [...settings.variables, newVariable];
      const updatedSettings = { ...settings, variables: updatedVariables };
      setSettings(updatedSettings);
      await api.post("/campaign-settings", { settings: updatedSettings });
      setVariable({ key: "", value: "" });
      toast.success("Variável adicionada com sucesso!");
    } catch (error) {
      console.error("Erro ao adicionar variável:", error);
      setSettings(settings);
      toast.error("Erro ao adicionar variável");
      toastError(error);
    }
  };

  const removeVariable = async () => {
    const newList = settings.variables.filter((v) => v.key !== selectedKey);
    const updatedSettings = { ...settings, variables: newList };
    try {
      setSettings(updatedSettings);
      await api.post("/campaign-settings", { settings: updatedSettings });
      setSelectedKey(null);
      toast.success("Variável removida com sucesso!");
    } catch (error) {
      console.error("Erro ao remover variável:", error);
      setSettings(settings);
      toast.error("Erro ao remover variável");
      toastError(error);
    }
  };

  const saveSettings = async () => {
    setLoading(true);
    try {
      await api.post("/campaign-settings", { settings });
      toast.success("Configurações salvas com sucesso!");
    } catch (error) {
      console.error("Erro ao salvar configurações:", error);
      toast.error("Erro ao salvar configurações");
      toastError(error);
    } finally {
      setLoading(false);
    }
  };

  const getConfigStats = () => {
    return {
      intervalConfigs: 3,
      avgInterval: Math.round((settings.messageInterval + settings.greaterInterval) / 2),
      efficiency: settings.messageInterval > 0 ? "Alta" : "Máxima",
      variables: settings.variables ? settings.variables.length : 0
    };
  };

  const stats = getConfigStats();

  const getIconSVG = (iconType, color, size = "22") => {
    const icons = {
      timer: (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" />
          <path d="M12 6V12L16 14" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      data: (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path d="M22 12H18L15 21L9 3L6 12H2" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      tune: (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <line x1="4" y1="21" x2="4" y2="14" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <line x1="4" y1="10" x2="4" y2="3" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <line x1="12" y1="21" x2="12" y2="12" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <line x1="12" y1="8" x2="12" y2="3" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <line x1="20" y1="21" x2="20" y2="16" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <line x1="20" y1="12" x2="20" y2="3" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <line x1="1" y1="14" x2="7" y2="14" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <line x1="9" y1="8" x2="15" y2="8" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <line x1="17" y1="16" x2="23" y2="16" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </svg>
      ),
      code: (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <polyline points="16 18 22 12 16 6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="8 6 2 12 8 18" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    };
    return icons[iconType] || icons.timer;
  };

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

  if (loading && !settings.messageInterval) {
    return (
      <div className={classes.mainContainer}>
        <Container maxWidth="xl" className={classes.container}>
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
            <CircularProgress size={60} />
          </Box>
        </Container>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: "#f5f5f5", minHeight: "100vh", fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <header className={classes.header}>
        <div className={classes.headerContent}>
          <div className={classes.headerText}>
            <Typography className={classes.headerTitle}>
              {i18n.t("campaignsConfig.title")}
            </Typography>
            <Typography className={classes.headerSubtitle}>
              Configure os intervalos e variáveis das campanhas de marketing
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
        <ConfirmationModal
          title={i18n.t("campaigns.confirmationModal.deleteTitle")}
          open={confirmationOpen}
          onClose={() => setConfirmationOpen(false)}
          onConfirm={removeVariable}
        >
          {i18n.t("campaigns.confirmationModal.deleteMessage")}
        </ConfirmationModal>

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
              <SimpleCard icon="timer" backgroundIcon="timer" title="Configurações" value={stats.intervalConfigs} cardClass={classes.intervalCard} iconColor="#0D3999" />
            </Grid>
            <Grid item xs={6} sm={4} md={3}>
              <SimpleCard icon="data" backgroundIcon="data" title="Intervalo Médio" value={`${stats.avgInterval}s`} cardClass={classes.performanceCard} iconColor="#16a34a" />
            </Grid>
            <Grid item xs={6} sm={4} md={3}>
              <SimpleCard icon="tune" backgroundIcon="tune" title="Eficiência" value={stats.efficiency} cardClass={classes.settingsCard} iconColor="#a855f7" />
            </Grid>
            <Grid item xs={6} sm={4} md={3}>
              <SimpleCard icon="code" backgroundIcon="code" title="Variáveis" value={stats.variables} cardClass={classes.variableCard} iconColor="#f59e0b" />
            </Grid>
          </Grid>
        </Box>

        <Paper className={classes.filtersSection} elevation={0}>
          <Typography className={classes.filtersTitle}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle" }}>
              <circle cx="12" cy="12" r="10" stroke="#0D3999" strokeWidth="2" />
              <path d="M12 6V12L16 14" stroke="#0D3999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Configuração de Intervalos
          </Typography>
          
          {loading ? (
            <Box display="flex" justifyContent="center" p={4}>
              <CircularProgress size={40} />
            </Box>
          ) : (
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <FormControl className={classes.modernFormControl} variant="outlined">
                  <InputLabel id="messageInterval-label">
                    {i18n.t("campaigns.settings.randomInterval")}
                  </InputLabel>
                  <Select name="messageInterval" id="messageInterval" labelId="messageInterval-label" label={i18n.t("campaigns.settings.randomInterval")} value={settings.messageInterval} onChange={handleOnChangeSettings}>
                    <MenuItem value={0}>{i18n.t("campaigns.settings.noBreak")}</MenuItem>
                    <MenuItem value={5}>5 segundos</MenuItem>
                    <MenuItem value={10}>10 segundos</MenuItem>
                    <MenuItem value={15}>15 segundos</MenuItem>
                    <MenuItem value={20}>20 segundos</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={4}>
                <FormControl className={classes.modernFormControl} variant="outlined">
                  <InputLabel id="longerIntervalAfter-label">
                    {i18n.t("campaigns.settings.intervalGapAfter")}
                  </InputLabel>
                  <Select name="longerIntervalAfter" id="longerIntervalAfter" labelId="longerIntervalAfter-label" label={i18n.t("campaigns.settings.intervalGapAfter")} value={settings.longerIntervalAfter} onChange={handleOnChangeSettings}>
                    <MenuItem value={0}>{i18n.t("campaigns.settings.undefined")}</MenuItem>
                    <MenuItem value={5}>5 {i18n.t("campaigns.settings.messages")}</MenuItem>
                    <MenuItem value={10}>10 {i18n.t("campaigns.settings.messages")}</MenuItem>
                    <MenuItem value={15}>15 {i18n.t("campaigns.settings.messages")}</MenuItem>
                    <MenuItem value={20}>20 {i18n.t("campaigns.settings.messages")}</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={4}>
                <FormControl className={classes.modernFormControl} variant="outlined">
                  <InputLabel id="greaterInterval-label">
                    {i18n.t("campaigns.settings.laggerTriggerRange")}
                  </InputLabel>
                  <Select name="greaterInterval" id="greaterInterval" labelId="greaterInterval-label" label={i18n.t("campaigns.settings.laggerTriggerRange")} value={settings.greaterInterval} onChange={handleOnChangeSettings}>
                    <MenuItem value={0}>{i18n.t("campaigns.settings.noBreak")}</MenuItem>
                    <MenuItem value={20}>20 segundos</MenuItem>
                    <MenuItem value={30}>30 segundos</MenuItem>
                    <MenuItem value={40}>40 segundos</MenuItem>
                    <MenuItem value={50}>50 segundos</MenuItem>
                    <MenuItem value={60}>60 segundos</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          )}
        </Paper>

        <Paper className={classes.filtersSection} elevation={0}>
          <Box display="flex" justifyContent="space-between" alignItems="center" marginBottom={2.5}>
            <Typography className={classes.filtersTitle}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle" }}>
                <polyline points="16 18 22 12 16 6" stroke="#0D3999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <polyline points="8 6 2 12 8 18" stroke="#0D3999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Gerenciamento de Variáveis
            </Typography>
            <button className={classes.expandButton} onClick={() => setShowVariablesSection(!showVariablesSection)}>
              {showVariablesSection ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              {showVariablesSection ? "Ocultar" : "Mostrar"}
            </button>
          </Box>

          <Collapse in={showVariablesSection}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Box display="flex" justifyContent="space-between" alignItems="center" marginBottom={2}>
                  <Typography variant="body2" style={{ color: "#666666", fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
                    As variáveis permitem personalizar suas mensagens de campanha automaticamente.
                  </Typography>
                  <Button onClick={() => setShowVariablesForm(!showVariablesForm)} className={classes.secondaryButton} disableElevation>
                    <AddIcon />
                    {i18n.t("campaigns.settings.addVar")}
                  </Button>
                </Box>
              </Grid>

              {showVariablesForm && (
                <>
                  <Grid item xs={12} md={6}>
                    <TextField label={i18n.t("campaigns.settings.shortcut")} variant="outlined" value={variable.key} name="key" onChange={handleOnChangeVariable} fullWidth className={classes.modernTextField} placeholder="Ex: nome, empresa, produto" size="small" />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField label={i18n.t("campaigns.settings.content")} variant="outlined" value={variable.value} name="value" onChange={handleOnChangeVariable} fullWidth className={classes.modernTextField} placeholder="Ex: João Silva, Minha Empresa LTDA" size="small" />
                  </Grid>
                  <Grid item xs={12} className={classes.textRight}>
                    <Button onClick={() => setShowVariablesForm(false)} className={classes.cancelButton} style={{ marginRight: 16 }} disableElevation>
                      {i18n.t("campaigns.settings.close")}
                    </Button>
                    <Button onClick={addVariable} className={classes.successButton} disableElevation>
                      <AddIcon />
                      {i18n.t("campaigns.settings.add")}
                    </Button>
                  </Grid>
                </>
              )}

              {settings.variables && settings.variables.length > 0 && (
                <Grid item xs={12}>
                  <TableContainer className={classes.tableCard}>
                    <Table className={classes.variablesTable}>
                      <TableHead>
                        <TableRow>
                          <TableCell style={{ width: "80px" }}>Ações</TableCell>
                          <TableCell>{i18n.t("campaigns.settings.shortcut")}</TableCell>
                          <TableCell>{i18n.t("campaigns.settings.content")}</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {settings.variables.map((v, k) => (
                          <TableRow key={k} hover>
                            <TableCell>
                              <IconButton size="small" onClick={() => { setSelectedKey(v.key); setConfirmationOpen(true); }} className={classes.deleteIcon} title="Deletar">
                                <DeleteOutlineIcon fontSize="small" />
                              </IconButton>
                            </TableCell>
                            <TableCell>
                              <span className={classes.variableKey}>{"{" + v.key + "}"}</span>
                            </TableCell>
                            <TableCell>{v.value}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Grid>
              )}

              {(!settings.variables || settings.variables.length === 0) && showVariablesSection && (
                <Grid item xs={12}>
                  <Box textAlign="center" padding={4}>
                    <CodeIcon style={{ fontSize: 64, color: "#d2d0ce", marginBottom: 16 }} />
                    <Typography variant="h6" style={{ color: "#666666", fontWeight: 600, marginBottom: 8, fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
                      Nenhuma variável criada
                    </Typography>
                    <Typography variant="body2" style={{ color: "#999999", fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
                      Crie variáveis para personalizar suas campanhas automaticamente
                    </Typography>
                  </Box>
                </Grid>
              )}
            </Grid>
          </Collapse>
        </Paper>

        <Box display="flex" justifyContent="center" marginTop={4} marginBottom={4}>
          <Button onClick={saveSettings} className={classes.successButton} disabled={loading} size="large" style={{ minWidth: 200 }} disableElevation>
            {loading ? <CircularProgress size={20} style={{ color: "white" }} /> : <SaveIcon />}
            {i18n.t("campaigns.settings.save")}
          </Button>
        </Box>
      </main>
    </div>
  );
};

export default CampaignsConfig;