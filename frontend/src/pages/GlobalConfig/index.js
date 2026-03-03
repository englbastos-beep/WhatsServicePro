import React, { useState, useEffect } from "react";
import {
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  CircularProgress,
  Box,
  makeStyles,
} from "@material-ui/core";
import { Save, CloudUpload, Delete } from "@material-ui/icons";
import { toast } from "react-toastify";

import api from "../../services/api";
import toastError from "../../errors/toastError";

const useStyles = makeStyles(theme => ({
  root: {
    backgroundColor: "#f5f5f5",
    minHeight: "100vh",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  container: {
    paddingTop: "32px",
    paddingBottom: "32px",
    maxWidth: "1600px",
    margin: "0 auto",
    padding: "32px 40px",
    position: "relative",
    zIndex: 1,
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
    display: "flex",
    alignItems: "center",
    gap: "12px",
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
  mainPaper: {
    background: "#ffffff",
    borderRadius: "12px",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
    border: "1px solid #e0e0e0",
    transition: "all 0.3s ease",
    overflow: "hidden",
    marginTop: "24px",
  },
  filterTabs: {
    display: "flex",
    gap: "8px",
    marginBottom: "20px",
    borderBottom: "2px solid #f0f0f0",
    paddingBottom: "12px",
    padding: "20px 24px 12px 24px",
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
    display: "flex",
    alignItems: "center",
    gap: "8px",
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
  contentPaper: {
    padding: "32px",
    backgroundColor: "#ffffff",
    boxShadow: "none",
    minHeight: "500px",
    display: "flex",
    flexDirection: "column",
  },
  sectionTitle: {
    fontSize: "16px",
    fontWeight: 700,
    color: "#1a1a1a",
    marginBottom: "20px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  formContent: {
    marginTop: "8px",
    flex: 1,
    display: "flex",
    flexDirection: "column",
  },
  textField: {
    marginBottom: "16px",
    width: "100%",
    "& .MuiOutlinedInput-root": {
      borderRadius: "8px",
      fontSize: "14px",
      color: "#333333",
      background: "#ffffff",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      transition: "all 0.2s ease",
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
      fontSize: "14px",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    },
    "& .MuiFormHelperText-root": {
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      fontSize: "12px",
    },
  },
  actions: {
    marginTop: "auto",
    paddingTop: "32px",
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px",
    borderTop: "2px solid #f0f0f0",
    paddingTop: "24px",
  },
  button: {
    padding: "12px 32px",
    background: "linear-gradient(135deg, #0D3999 0%, #0A2C7A 100%)",
    color: "#ffffff",
    border: "none",
    borderRadius: "10px",
    fontSize: "15px",
    fontWeight: 700,
    cursor: "pointer",
    transition: "all 0.3s ease",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    boxShadow: "0 4px 12px rgba(13, 57, 153, 0.3)",
    textTransform: "none",
    minWidth: "160px",
    "&:hover": {
      transform: "translateY(-2px)",
      boxShadow: "0 6px 20px rgba(13, 57, 153, 0.4)",
      background: "linear-gradient(135deg, #0D3999 0%, #0A2C7A 100%)",
    },
    "&:active": {
      transform: "translateY(0)",
    },
    "&:disabled": {
      background: "#d0d0d0",
      boxShadow: "none",
    },
  },
  uploadButton: {
    padding: "10px 24px",
    background: "#ffffff",
    color: "#0D3999",
    border: "2px solid #0D3999",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.2s ease",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    textTransform: "none",
    marginTop: "8px",
    marginBottom: "8px",
    "&:hover": {
      background: "#0D3999",
      color: "#ffffff",
      transform: "translateY(-1px)",
      boxShadow: "0 4px 12px rgba(13, 57, 153, 0.3)",
    },
    "&:disabled": {
      borderColor: "#d0d0d0",
      color: "#d0d0d0",
      cursor: "not-allowed",
    },
  },
  removeButton: {
    padding: "10px 24px",
    background: "#ffffff",
    color: "#dc3545",
    border: "2px solid #dc3545",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.2s ease",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    textTransform: "none",
    marginTop: "8px",
    marginBottom: "8px",
    marginLeft: "8px",
    "&:hover": {
      background: "#dc3545",
      color: "#ffffff",
      transform: "translateY(-1px)",
      boxShadow: "0 4px 12px rgba(220, 53, 69, 0.3)",
    },
  },
  loadingWrapper: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "400px",
    padding: "48px",
  },
  helperText: {
    color: "#666666",
    fontSize: "12px",
    marginTop: "-8px",
    marginBottom: "16px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    lineHeight: 1.5,
    "& code": {
      background: "#f5f5f5",
      padding: "2px 6px",
      borderRadius: "4px",
      fontFamily: "monospace",
      fontSize: "11px",
    },
  },
  brandingPreviewImg: {
    maxWidth: "200px",
    maxHeight: "80px",
    borderRadius: "8px",
    boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
    objectFit: "contain",
    background: "#fafafa",
    border: "1px solid #e0e0e0",
  },
  previewContainer: {
    marginTop: "12px",
    marginBottom: "12px",
    padding: "12px",
    background: "#f9f9f9",
    borderRadius: "8px",
    border: "1px solid #e0e0e0",
    display: "inline-block",
  },
  fieldLabel: {
    fontSize: "13px",
    fontWeight: 600,
    color: "#666666",
    marginBottom: "8px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  fieldIcon: {
    width: "18px",
    height: "18px",
    color: "#0D3999",
  },
}));

const resolveImageUrl = (value) => {
  if (!value) return "";
  if (value.startsWith("http")) return value;

  const base = process.env.REACT_APP_BACKEND_URL || "";
  if (!base) return value;

  const normalizedBase = base.replace(/\/+$/, "");
  const path = value.startsWith("/") ? value : `/${value}`;
  return `${normalizedBase}${path}`;
};

const GlobalConfig = () => {
  const classes = useStyles();

  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState({
    loginLogo: false,
    loginBackground: false
  });

  const [config, setConfig] = useState({
    mpAccessToken: "",
    smtpHost: "",
    smtpPort: "",
    smtpSecure: "false",
    smtpUser: "",
    smtpPass: "",
    smtpFrom: "",
    trialExpiration: "",
    loginLogo: "",
    loginBackground: "",
    loginWhatsapp: ""
  });

  const handleChange = e => {
    const { name, value } = e.target;

    if (name === "trialExpiration") {
      const onlyDigits = value.replace(/\D/g, "");
      return setConfig(prev => ({ ...prev, [name]: onlyDigits }));
    }

    setConfig(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    setSaving(true);

    try {
      await api.put("/global-config", config);
      toast.success("Configurações salvas com sucesso.");
    } catch (err) {
      toastError(err);
    } finally {
      setSaving(false);
    }
  };

  const fetchConfig = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/global-config");
      setConfig(prev => ({
        ...prev,
        ...data,
        trialExpiration:
          data.trialExpiration !== undefined && data.trialExpiration !== null
            ? String(data.trialExpiration)
            : prev.trialExpiration
      }));
    } catch (err) {
      toastError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  const handleBrandingUpload = async (field, file) => {
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("field", field);

    try {
      setUploading(prev => ({ ...prev, [field]: true }));
      const { data } = await api.post("/global-config/upload", formData);

      const url = data?.url || data?.[field];

      if (url) {
        setConfig(prev => ({
          ...prev,
          [field]: url
        }));
      }

      toast.success("Imagem atualizada com sucesso.");
    } catch (err) {
      toastError(err);
    } finally {
      setUploading(prev => ({ ...prev, [field]: false }));
    }
  };

  const handleRemoveImage = async (field) => {
    try {
      setConfig(prev => ({
        ...prev,
        [field]: ""
      }));
      toast.success("Imagem removida com sucesso.");
    } catch (err) {
      toastError(err);
    }
  };
if (loading) {
    return (
      <div className={classes.root}>
        <header className={classes.header}>
          <div className={classes.headerContent}>
            <div className={classes.headerText}>
              <Typography className={classes.headerTitle}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="3" stroke="#0D3999" strokeWidth="2"/>
                  <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" stroke="#0D3999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Configurações Globais da Plataforma
              </Typography>
              <Typography className={classes.headerSubtitle}>
                Configure os parâmetros gerais do sistema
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

        <main className={classes.container}>
          <Paper className={classes.mainPaper} elevation={0}>
            <div className={classes.loadingWrapper}>
              <CircularProgress size={40} style={{ color: "#0D3999" }} />
            </div>
          </Paper>
        </main>
      </div>
    );
  }

  return (
    <div className={classes.root}>
      <header className={classes.header}>
        <div className={classes.headerContent}>
          <div className={classes.headerText}>
            <Typography className={classes.headerTitle}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="3" stroke="#0D3999" strokeWidth="2"/>
                <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" stroke="#0D3999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Configurações Globais da Plataforma
            </Typography>
            <Typography className={classes.headerSubtitle}>
              Configure os parâmetros gerais do sistema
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

      <main className={classes.container}>
        <Paper className={classes.mainPaper} elevation={0}>
          <div className={classes.filterTabs}>
            <button 
              className={`${classes.filterTab} ${tab === 0 ? classes.filterTabActive : ''}`}
              onClick={() => setTab(0)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <rect x="1" y="4" width="22" height="16" rx="2" stroke="currentColor" strokeWidth="2"/>
                <path d="M1 10h22" stroke="currentColor" strokeWidth="2"/>
                <circle cx="6" cy="14" r="1" fill="currentColor"/>
                <circle cx="10" cy="14" r="1" fill="currentColor"/>
                <circle cx="14" cy="14" r="1" fill="currentColor"/>
              </svg>
              Mercado Pago
            </button>
            
            <button 
              className={`${classes.filterTab} ${tab === 1 ? classes.filterTabActive : ''}`}
              onClick={() => setTab(1)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="currentColor" strokeWidth="2"/>
                <path d="M22 6l-10 7L2 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              E-mail (SMTP)
            </button>
            
            <button 
              className={`${classes.filterTab} ${tab === 2 ? classes.filterTabActive : ''}`}
              onClick={() => setTab(2)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                <path d="M12 6v6l4 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              Trial / Assinatura
            </button>
            
            <button 
              className={`${classes.filterTab} ${tab === 3 ? classes.filterTabActive : ''}`}
              onClick={() => setTab(3)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
                <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor"/>
                <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Login / Capa
            </button>
          </div>

          <div className={classes.contentPaper}>
            <div className={classes.formContent}>
              {tab === 0 && (
                <>
                  <Typography variant="subtitle1" className={classes.sectionTitle}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle", marginRight: "8px" }}>
                      <rect x="1" y="4" width="22" height="16" rx="2" stroke="#0D3999" strokeWidth="2"/>
                      <path d="M1 10h22" stroke="#0D3999" strokeWidth="2"/>
                      <circle cx="6" cy="14" r="1" fill="#0D3999"/>
                      <circle cx="10" cy="14" r="1" fill="#0D3999"/>
                      <circle cx="14" cy="14" r="1" fill="#0D3999"/>
                    </svg>
                    Mercado Pago
                  </Typography>

                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <div className={classes.fieldLabel}>
                        <svg className={classes.fieldIcon} viewBox="0 0 24 24" fill="none">
                          <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        Access Token
                      </div>
                      <TextField
                        name="mpAccessToken"
                        value={config.mpAccessToken}
                        onChange={handleChange}
                        variant="outlined"
                        fullWidth
                        className={classes.textField}
                        size="small"
                        placeholder="Digite o Access Token do Mercado Pago"
                      />
                      <div className={classes.helperText}>
                        Use o Access Token do Mercado Pago da conta principal da
                        plataforma. As empresas clientes usarão sempre essa
                        configuração.
                      </div>
                    </Grid>
                  </Grid>
                </>
              )}

              {tab === 1 && (
                <>
                  <Typography variant="subtitle1" className={classes.sectionTitle}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle", marginRight: "8px" }}>
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="#0D3999" strokeWidth="2"/>
                      <path d="M22 6l-10 7L2 6" stroke="#0D3999" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                    E-mail (SMTP)
                  </Typography>

                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <div className={classes.fieldLabel}>
                        <svg className={classes.fieldIcon} viewBox="0 0 24 24" fill="none">
                          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                          <path d="M2 12h20" stroke="currentColor" strokeWidth="2"/>
                          <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" stroke="currentColor" strokeWidth="2"/>
                        </svg>
                        Host
                      </div>
                      <TextField
                        name="smtpHost"
                        value={config.smtpHost}
                        onChange={handleChange}
                        variant="outlined"
                        fullWidth
                        className={classes.textField}
                        size="small"
                        placeholder="smtp.gmail.com"
                      />
                    </Grid>

                    <Grid item xs={6} sm={3}>
                      <div className={classes.fieldLabel}>
                        <svg className={classes.fieldIcon} viewBox="0 0 24 24" fill="none">
                          <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        Porta
                      </div>
                      <TextField
                        name="smtpPort"
                        value={config.smtpPort}
                        onChange={handleChange}
                        variant="outlined"
                        fullWidth
                        className={classes.textField}
                        size="small"
                        placeholder="587"
                      />
                    </Grid>

                    <Grid item xs={6} sm={3}>
                      <div className={classes.fieldLabel}>
                        <svg className={classes.fieldIcon} viewBox="0 0 24 24" fill="none">
                          <rect x="3" y="11" width="18" height="11" rx="2" stroke="currentColor" strokeWidth="2"/>
                          <path d="M7 11V7a5 5 0 0110 0v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                        </svg>
                        Secure
                      </div>
                      <TextField
                        name="smtpSecure"
                        value={config.smtpSecure}
                        onChange={handleChange}
                        variant="outlined"
                        fullWidth
                        className={classes.textField}
                        size="small"
                        placeholder="false"
                        helperText={`"true" para SSL/TLS, "false" para STARTTLS`}
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <div className={classes.fieldLabel}>
                        <svg className={classes.fieldIcon} viewBox="0 0 24 24" fill="none">
                          <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                          <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                        </svg>
                        E-mail
                      </div>
                      <TextField
                        name="smtpUser"
                        value={config.smtpUser}
                        onChange={handleChange}
                        variant="outlined"
                        fullWidth
                        className={classes.textField}
                        size="small"
                        placeholder="seu-email@gmail.com"
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <div className={classes.fieldLabel}>
                        <svg className={classes.fieldIcon} viewBox="0 0 24 24" fill="none">
                          <path d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        Senha de app
                      </div>
                      <TextField
                        name="smtpPass"
                        value={config.smtpPass}
                        onChange={handleChange}
                        variant="outlined"
                        fullWidth
                        className={classes.textField}
                        size="small"
                        type="password"
                        placeholder="••••••••••••••••"
                      />
                    </Grid>

                    <Grid item xs={12}>
                      <div className={classes.fieldLabel}>
                        <svg className={classes.fieldIcon} viewBox="0 0 24 24" fill="none">
                          <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        Remetente (FROM)
                      </div>
                      <TextField
                        name="smtpFrom"
                        value={config.smtpFrom}
                        onChange={handleChange}
                        variant="outlined"
                        fullWidth
                        className={classes.textField}
                        size="small"
                        placeholder='Sua Empresa <suporte@gmail.com>'
                        helperText={`Exemplo: Sua empresa <suporte@gmail.com>`}
                      />
                    </Grid>
                  </Grid>
                </>
              )}

              {tab === 2 && (
                <>
                  <Typography variant="subtitle1" className={classes.sectionTitle}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle", marginRight: "8px" }}>
                      <circle cx="12" cy="12" r="10" stroke="#0D3999" strokeWidth="2"/>
                      <path d="M12 6v6l4 2" stroke="#0D3999" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                    Trial / Período de Teste
                  </Typography>

                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={4}>
                      <div className={classes.fieldLabel}>
                        <svg className={classes.fieldIcon} viewBox="0 0 24 24" fill="none">
                          <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
                          <path d="M16 2v4M8 2v4M3 10h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                        </svg>
                        Dias de teste
                      </div>
                      <TextField
                        name="trialExpiration"
                        value={config.trialExpiration}
                        onChange={handleChange}
                        variant="outlined"
                        fullWidth
                        className={classes.textField}
                        size="small"
                        type="number"
                        inputProps={{ min: 1 }}
                        placeholder="3"
                      />
                      <div className={classes.helperText}>
                        Quantidade de dias de teste que a empresa nova terá. Se
                        vazio, o sistema usa o valor padrão do .env (APP_TRIALEXPIRATION,
                        ex.: 3).
                      </div>
                    </Grid>
                  </Grid>
                </>
              )}

              {tab === 3 && (
                <>
                  <Typography variant="subtitle1" className={classes.sectionTitle}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle", marginRight: "8px" }}>
                      <rect x="3" y="3" width="18" height="18" rx="2" stroke="#0D3999" strokeWidth="2"/>
                      <circle cx="8.5" cy="8.5" r="1.5" fill="#0D3999"/>
                      <path d="M21 15l-5-5L5 21" stroke="#0D3999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Login / capa
                  </Typography>

                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <div className={classes.fieldLabel}>
                        <svg className={classes.fieldIcon} viewBox="0 0 24 24" fill="none">
                          <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
                          <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor"/>
                          <path d="M21 15l-5-5L5 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        Logo do login
                      </div>

                      {config.loginLogo && (
                        <Box className={classes.previewContainer}>
                          <img
                            src={resolveImageUrl(config.loginLogo)}
                            alt="Logo do login"
                            className={classes.brandingPreviewImg}
                          />
                        </Box>
                      )}

                      <input
                        id="loginLogoUpload"
                        type="file"
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={(e) =>
                          handleBrandingUpload("loginLogo", e.target.files[0])
                        }
                      />
                      <Box display="flex" alignItems="center">
                        <label htmlFor="loginLogoUpload">
                          <Button
                            variant="outlined"
                            component="span"
                            startIcon={<CloudUpload />}
                            className={classes.uploadButton}
                            disabled={uploading.loginLogo}
                          >
                            {uploading.loginLogo ? "Enviando..." : "Enviar logo"}
                          </Button>
                        </label>
                        {config.loginLogo && (
                          <Button
                            variant="outlined"
                            startIcon={<Delete />}
                            className={classes.removeButton}
                            onClick={() => handleRemoveImage("loginLogo")}
                          >
                            Remover
                          </Button>
                        )}
                      </Box>

                      <div className={classes.helperText}>
                        Se nenhuma imagem for enviada, o sistema usa <code>/logo.png</code>.
                      </div>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <div className={classes.fieldLabel}>
                        <svg className={classes.fieldIcon} viewBox="0 0 24 24" fill="none">
                          <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        Imagem de fundo (capa)
                      </div>

                      {config.loginBackground && (
                        <Box className={classes.previewContainer}>
                          <img
                            src={resolveImageUrl(config.loginBackground)}
                            alt="Capa do login"
                            className={classes.brandingPreviewImg}
                          />
                        </Box>
                      )}

                      <input
                        id="loginBackgroundUpload"
                        type="file"
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={(e) =>
                          handleBrandingUpload("loginBackground", e.target.files[0])
                        }
                      />
                      <Box display="flex" alignItems="center">
                        <label htmlFor="loginBackgroundUpload">
                          <Button
                            variant="outlined"
                            component="span"
                            startIcon={<CloudUpload />}
                            className={classes.uploadButton}
                            disabled={uploading.loginBackground}
                          >
                            {uploading.loginBackground ? "Enviando..." : "Enviar capa"}
                          </Button>
                        </label>
                        {config.loginBackground && (
                          <Button
                            variant="outlined"
                            startIcon={<Delete />}
                            className={classes.removeButton}
                            onClick={() => handleRemoveImage("loginBackground")}
                          >
                            Remover
                          </Button>
                        )}
                      </Box>

                      <div className={classes.helperText}>
                        Recomendada imagem em <code>.webp</code> ou <code>.jpg</code>. 
                        Se vazio, o sistema usa a capa padrão.
                      </div>
                    </Grid>

                    <Grid item xs={12}>
                      <div className={classes.fieldLabel}>
                        <svg className={classes.fieldIcon} viewBox="0 0 24 24" fill="none">
                          <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        Link do WhatsApp do login
                      </div>
                      <TextField
                        name="loginWhatsapp"
                        value={config.loginWhatsapp}
                        onChange={handleChange}
                        variant="outlined"
                        fullWidth
                        className={classes.textField}
                        size="small"
                        placeholder="https://wa.me/5541999999999"
                      />
                      <div className={classes.helperText}>
                        Exemplo: <code>https://wa.me/5541999999999</code>. Usado no botão
                        de WhatsApp da tela de login e no botão "Chamar suporte".
                      </div>
                    </Grid>
                  </Grid>
                </>
              )}

              <div className={classes.actions}>
                <Button
                  onClick={handleSubmit}
                  color="primary"
                  variant="contained"
                  className={classes.button}
                  startIcon={!saving && <Save />}
                  disabled={saving}
                >
                  {saving ? <CircularProgress size={20} /> : "Salvar"}
                </Button>
              </div>
            </div>
          </div>
        </Paper>
      </main>
    </div>
  );
};

export default GlobalConfig;