import React, { useState, useEffect, useContext } from "react";
import { useHistory } from "react-router-dom";
import { makeStyles } from "@material-ui/core/styles";
import Paper from "@material-ui/core/Paper";
import Container from "@material-ui/core/Container";
import Box from "@material-ui/core/Box";
import Divider from "@material-ui/core/Divider";
import Chip from "@material-ui/core/Chip";

import { i18n } from "../../translate/i18n";
import { Button, CircularProgress, Grid, TextField, Typography } from "@material-ui/core";
import { Field, Form, Formik } from "formik";
import toastError from "../../errors/toastError";
import { toast } from "react-toastify";
import SendIcon from '@mui/icons-material/Send';
import MessageIcon from "@material-ui/icons/Message";
import CodeIcon from "@material-ui/icons/Code";
import AttachFileIcon from "@material-ui/icons/AttachFile";
import InfoIcon from "@material-ui/icons/Info";
import PlayArrowIcon from "@material-ui/icons/PlayArrow";

import axios from "axios";
import usePlans from "../../hooks/usePlans";
import { AuthContext } from "../../context/Auth/AuthContext";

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
  infoSection: {
    background: "#ffffff",
    border: "1px solid #e0e0e0",
    borderRadius: "12px",
    padding: "24px",
    marginBottom: "24px",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
  },
  methodSection: {
    background: "#ffffff",
    border: "1px solid #e0e0e0",
    borderRadius: "12px",
    padding: "24px",
    marginBottom: "24px",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
  },
  sectionTitle: {
    fontWeight: 700,
    fontSize: "16px",
    color: "#1a1a1a",
    marginBottom: "20px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  subSectionTitle: {
    fontWeight: 700,
    fontSize: "15px",
    color: "#1a1a1a",
    marginBottom: "16px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  methodCard: {
    backgroundColor: "#f8f9fa",
    borderRadius: "12px",
    padding: "24px",
    border: "1px solid #e0e0e0",
    transition: "all 0.3s ease",
    height: "100%",
    "&:hover": {
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
    },
  },
  methodHeader: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "16px",
    flexWrap: "wrap",
  },
  methodChip: {
    fontWeight: 700,
    minWidth: "70px",
    borderRadius: "8px",
    backgroundColor: "rgba(13, 57, 153, 0.15)",
    color: "#0D3999",
    fontSize: "12px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    border: "1px solid rgba(13, 57, 153, 0.3)",
  },
  endpointInfo: {
    backgroundColor: "#1a1a1a",
    color: "#f3f2f1",
    padding: "20px",
    borderRadius: "10px",
    fontSize: "13px",
    fontFamily: "'Consolas', 'Monaco', 'Courier New', monospace",
    marginBottom: "0",
    border: "1px solid #333333",
    "& pre": {
      margin: 0,
      whiteSpace: "pre-wrap",
      lineHeight: 1.6,
    },
  },
  formSection: {
    backgroundColor: "#f8f9fa",
    borderRadius: "12px",
    padding: "24px",
    border: "1px solid #e0e0e0",
    height: "100%",
  },
  formTitle: {
    fontWeight: 700,
    fontSize: "15px",
    color: "#1a1a1a",
    marginBottom: "20px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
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
      fontSize: "14px",
      fontWeight: 500,
      color: "#666666",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      "&.Mui-focused": {
        color: "#0D3999",
      },
    },
  },
  sendButton: {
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
  sendButtonBlue: {
    padding: "14px 32px",
    background: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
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
    boxShadow: "0 4px 12px rgba(22, 163, 74, 0.3)",
    textTransform: "none",
    "&:hover": {
      transform: "translateY(-2px)",
      boxShadow: "0 6px 20px rgba(22, 163, 74, 0.4)",
      background: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
    },
    "&:active": {
      transform: "translateY(0)",
    },
  },
  fileInput: {
    width: "100%",
    padding: "24px",
    border: "2px dashed #e0e0e0",
    borderRadius: "10px",
    backgroundColor: "#ffffff",
    textAlign: "center",
    transition: "all 0.2s ease",
    "&:hover": {
      borderColor: "#0D3999",
      backgroundColor: "#f8f9fa",
    },
    "& input[type='file']": {
      width: "100%",
      padding: "8px",
      fontSize: "14px",
      color: "#666666",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    },
  },
  instructionsList: {
    paddingLeft: "24px",
    "& li": {
      marginBottom: "8px",
      color: "#333333",
      fontSize: "14px",
      lineHeight: 1.6,
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    },
    "& ul": {
      marginTop: "8px",
      paddingLeft: "16px",
    },
  },
  divider: {
    margin: "24px 0",
    backgroundColor: "#e0e0e0",
  },
  sectionIcon: {
    fontSize: "20px",
    color: "#0D3999",
  },
}));
const MessagesAPI = () => {
  const classes = useStyles();
  const history = useHistory();

  const [formMessageTextData,] = useState({ token: '', number: '', body: '', userId: '', queueId: '' })
  const [formMessageMediaData,] = useState({ token: '', number: '', medias: '', body:'', userId: '', queueId: '' })
  const [file, setFile] = useState({})
  const { user, socket } = useContext(AuthContext);

  const { getPlanCompany } = usePlans();

  useEffect(() => {
    async function fetchData() {
      const companyId = user.companyId;
      const planConfigs = await getPlanCompany(undefined, companyId);
      if (!planConfigs.plan.useExternalApi) {
        toast.error("Esta empresa não possui permissão para acessar essa página! Estamos lhe redirecionando.");
        setTimeout(() => {
          history.push(`/`)
        }, 1000);
      }
    }
    fetchData();
  }, []);

  const getEndpoint = () => {
    return process.env.REACT_APP_BACKEND_URL + '/api/messages/send'
  }

  const handleSendTextMessage = async (values) => {
    const { number, body, userId, queueId } = values;
    const data = { number, body, userId, queueId };
    try {
      await axios.request({
        url: getEndpoint(),
        method: 'POST',
        data,
        headers: {
          'Content-type': 'application/json',
          'Authorization': `Bearer ${values.token}` 
        }
      })
      toast.success('Mensagem enviada com sucesso');
    } catch (err) {
      toastError(err);
    }
  }

  const handleSendMediaMessage = async (values) => {
    try {
      const firstFile = file[0];
      const data = new FormData();
      data.append('number', values.number);
      data.append('body', values.body ? values.body: firstFile.name);
      data.append('userId', values.userId);
      data.append('queueId', values.queueId);
      data.append('medias', firstFile);
      await axios.request({
        url: getEndpoint(),
        method: 'POST',
        data,
        headers: {
          'Content-type': 'multipart/form-data',
          'Authorization': `Bearer ${values.token}`
        }
      })
      toast.success('Mensagem enviada com sucesso');
    } catch (err) {
      toastError(err);
    }
  }

  const renderFormMessageText = () => {
    return (
      <div className={classes.formSection}>
        <Typography className={classes.formTitle}>
          <PlayArrowIcon style={{ fontSize: 20, color: "#0D3999" }} />
          Teste de Envio - Mensagem de Texto
        </Typography>
        <Formik
          initialValues={formMessageTextData}
          enableReinitialize={true}
          onSubmit={(values, actions) => {
            setTimeout(async () => {
              await handleSendTextMessage(values);
              actions.setSubmitting(false);
              actions.resetForm()
            }, 400);
          }}
        >
          {({ isSubmitting }) => (
            <Form>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Field
                    as={TextField}
                    label={i18n.t("messagesAPI.textMessage.token")}
                    name="token"
                    variant="outlined"
                    margin="dense"
                    fullWidth
                    className={classes.textField}
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Field
                    as={TextField}
                    label={i18n.t("messagesAPI.textMessage.number")}
                    name="number"
                    variant="outlined"
                    margin="dense"
                    fullWidth
                    className={classes.textField}
                    required
                  />
                </Grid>
                <Grid item xs={12}>
                  <Field
                    as={TextField}
                    label={i18n.t("messagesAPI.textMessage.body")}
                    name="body"
                    variant="outlined"
                    margin="dense"
                    fullWidth
                    multiline
                    rows={3}
                    className={classes.textField}
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Field
                    as={TextField}
                    label={i18n.t("messagesAPI.textMessage.userId")}
                    name="userId"
                    variant="outlined"
                    margin="dense"
                    fullWidth
                    className={classes.textField}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Field
                    as={TextField}
                    label={i18n.t("messagesAPI.textMessage.queueId")}
                    name="queueId"
                    variant="outlined"
                    margin="dense"
                    fullWidth
                    className={classes.textField}
                  />
                </Grid>
                <Grid item xs={12} style={{ textAlign: "right", marginTop: "8px" }}>
                  <Button
                    type="submit"
                    startIcon={<SendIcon />}
                    variant="contained"
                    className={classes.sendButton}
                    disabled={isSubmitting}
                    disableElevation
                  >
                    {isSubmitting ? (
                      <CircularProgress size={24} color="inherit" />
                    ) : 'Enviar Mensagem'}
                  </Button>
                </Grid>
              </Grid>
            </Form>
          )}
        </Formik>
      </div>
    )
  }

  const renderFormMessageMedia = () => {
    return (
      <div className={classes.formSection}>
        <Typography className={classes.formTitle}>
          <PlayArrowIcon style={{ fontSize: 20, color: "#0D3999" }} />
          Teste de Envio - Mensagem com Mídia
        </Typography>
        <Formik
          initialValues={formMessageMediaData}
          enableReinitialize={true}
          onSubmit={(values, actions) => {
            setTimeout(async () => {
              await handleSendMediaMessage(values);
              actions.setSubmitting(false);
              actions.resetForm()
              document.getElementById('medias').files = null
              document.getElementById('medias').value = null
            }, 400);
          }}
        >
          {({ isSubmitting }) => (
            <Form>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Field
                    as={TextField}
                    label={i18n.t("messagesAPI.mediaMessage.token")}
                    name="token"
                    variant="outlined"
                    margin="dense"
                    fullWidth
                    className={classes.textField}
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Field
                    as={TextField}
                    label={i18n.t("messagesAPI.mediaMessage.number")}
                    name="number"
                    variant="outlined"
                    margin="dense"
                    fullWidth
                    className={classes.textField}
                    required
                  />
                </Grid>
                <Grid item xs={12}>
                  <Field
                    as={TextField}
                    label={i18n.t("messagesAPI.textMessage.body")}
                    name="body"
                    variant="outlined"
                    margin="dense"
                    fullWidth
                    multiline
                    rows={3}
                    className={classes.textField}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Field
                    as={TextField}
                    label={i18n.t("messagesAPI.textMessage.userId")}
                    name="userId"
                    variant="outlined"
                    margin="dense"
                    fullWidth
                    className={classes.textField}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Field
                    as={TextField}
                    label={i18n.t("messagesAPI.textMessage.queueId")}
                    name="queueId"
                    variant="outlined"
                    margin="dense"
                    fullWidth
                    className={classes.textField}
                  />
                </Grid>
                <Grid item xs={12}>
                  <div className={classes.fileInput}>
                    <AttachFileIcon style={{ marginBottom: "8px", color: "#666666", fontSize: 28 }} />
                    <Typography variant="body2" style={{ 
                      marginBottom: "8px", 
                      color: "#666666", 
                      fontWeight: 500, 
                      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" 
                    }}>
                      Selecione um arquivo para envio
                    </Typography>
                    <input 
                      type="file" 
                      name="medias" 
                      id="medias" 
                      required 
                      onChange={(e) => setFile(e.target.files)} 
                    />
                  </div>
                </Grid>
                <Grid item xs={12} style={{ textAlign: "right", marginTop: "8px" }}>
                  <Button
                    type="submit"
                    startIcon={<SendIcon />}
                    variant="contained"
                    className={classes.sendButtonBlue}
                    disabled={isSubmitting}
                    disableElevation
                  >
                    {isSubmitting ? (
                      <CircularProgress size={24} color="inherit" />
                    ) : 'Enviar com Mídia'}
                  </Button>
                </Grid>
              </Grid>
            </Form>
          )}
        </Formik>
      </div>
    )
  }
  return (
    <div style={{ 
      backgroundColor: "#f5f5f5", 
      minHeight: "100vh",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    }}>
      <header className={classes.header}>
        <div className={classes.headerContent}>
          <div className={classes.headerText}>
            <Typography className={classes.headerTitle}>
              {i18n.t("messagesAPI.API.title")}
            </Typography>
            <Typography className={classes.headerSubtitle}>
              Envie mensagens via API de forma simples e eficiente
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
        
        {/* Info Section */}
        <Paper className={classes.infoSection} elevation={0}>
          <Typography className={classes.sectionTitle}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle" }}>
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
              <path d="M12 16V12M12 8H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            {i18n.t("messagesAPI.API.methods.title")}
          </Typography>
          
          <ol className={classes.instructionsList}>
            <li>{i18n.t("messagesAPI.API.methods.messagesText")}</li>
            <li>{i18n.t("messagesAPI.API.methods.messagesMidia")}</li>
          </ol>

          <Divider className={classes.divider} />

          <Typography className={classes.subSectionTitle}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle" }}>
              <path d="M16 18L22 12L16 6M8 6L2 12L8 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {i18n.t("messagesAPI.API.instructions.title")}
          </Typography>
          
          <Typography style={{ 
            fontWeight: 600, 
            marginBottom: "12px", 
            fontSize: "14px", 
            color: "#1a1a1a", 
            fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" 
          }}>
            {i18n.t("messagesAPI.API.instructions.comments")}
          </Typography>
          
          <ul className={classes.instructionsList}>
            <li>{i18n.t("messagesAPI.API.instructions.comments1")}</li>
            <li>
              {i18n.t("messagesAPI.API.instructions.comments2")}
              <ul>
                <li>{i18n.t("messagesAPI.API.instructions.codeCountry")}</li>
                <li>{i18n.t("messagesAPI.API.instructions.code")}</li>
                <li>{i18n.t("messagesAPI.API.instructions.number")}</li>
              </ul>
            </li>
          </ul>
        </Paper>

        {/* Text Message Section */}
        <div className={classes.methodSection}>
          <Typography className={classes.sectionTitle}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle" }}>
              <path d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {i18n.t("messagesAPI.API.text.title")}
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12} lg={6}>
              <div className={classes.methodCard}>
                <div className={classes.methodHeader}>
                  <Chip
                    label="POST"
                    className={classes.methodChip}
                    size="small"
                  />
                  <Typography variant="h6" style={{ 
                    fontWeight: 600, 
                    fontSize: "16px", 
                    color: "#1a1a1a", 
                    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" 
                  }}>
                    Envio de Mensagem de Texto
                  </Typography>
                </div>
                
                <Typography variant="body2" style={{ 
                  marginBottom: "16px", 
                  color: "#666666", 
                  fontSize: "14px", 
                  fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" 
                }}>
                  {i18n.t("messagesAPI.API.text.instructions")}
                </Typography>
                
                <div className={classes.endpointInfo}>
                  <pre>{`Endpoint: ${getEndpoint()}
Método: POST
Headers: Authorization Bearer (token) e Content-Type (application/json)

Body:
{
  "number": "558599999999",
  "body": "Message",
  "userId": "ID usuário ou \"\"",
  "queueId": "ID Fila ou \"\"",
  "sendSignature": "true/false",
  "closeTicket": "true/false"
}`}</pre>
                </div>
              </div>
            </Grid>
            
            <Grid item xs={12} lg={6}>
              {renderFormMessageText()}
            </Grid>
          </Grid>
        </div>

        {/* Media Message Section */}
        <div className={classes.methodSection}>
          <Typography className={classes.sectionTitle}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ display: "inline-block", verticalAlign: "middle" }}>
              <path d="M21.44 11.05L12.25 20.24C11.1242 21.3658 9.59723 21.9983 8.005 21.9983C6.41277 21.9983 4.88579 21.3658 3.76 20.24C2.63421 19.1142 2.00168 17.5872 2.00168 15.995C2.00168 14.4028 2.63421 12.8758 3.76 11.75L12.33 3.18C13.0806 2.42944 14.0925 2.00749 15.145 2.00749C16.1975 2.00749 17.2094 2.42944 17.96 3.18C18.7106 3.93056 19.1325 4.94249 19.1325 5.995C19.1325 7.04751 18.7106 8.05944 17.96 8.81L9.38 17.38C9.00472 17.7553 8.49877 17.9663 7.97 17.9663C7.44123 17.9663 6.93528 17.7553 6.56 17.38C6.18472 17.0047 5.97369 16.4988 5.97369 15.97C5.97369 15.4412 6.18472 14.9353 6.56 14.56L14.5 6.63" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {i18n.t("messagesAPI.API.media.title")}
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12} lg={6}>
              <div className={classes.methodCard}>
                <div className={classes.methodHeader}>
                  <Chip
                    label="POST"
                    className={classes.methodChip}
                    size="small"
                  />
                  <Typography variant="h6" style={{ 
                    fontWeight: 600, 
                    fontSize: "16px", 
                    color: "#1a1a1a", 
                    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" 
                  }}>
                    Envio de Mensagem com Mídia
                  </Typography>
                </div>
                
                <Typography variant="body2" style={{ 
                  marginBottom: "16px", 
                  color: "#666666", 
                  fontSize: "14px", 
                  fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" 
                }}>
                  {i18n.t("messagesAPI.API.media.instructions")}
                </Typography>
                
                <div className={classes.endpointInfo}>
                  <pre>{`Endpoint: ${getEndpoint()}
Método: POST
Headers: Authorization Bearer (token) e Content-Type (multipart/form-data)

FormData:
• number: 558599999999
• body: Message
• userId: ID usuário ou ""
• queueId: ID da fila ou ""
• medias: arquivo
• sendSignature: true/false
• closeTicket: true/false`}</pre>
                </div>
              </div>
            </Grid>
            
            <Grid item xs={12} lg={6}>
              {renderFormMessageMedia()}
            </Grid>
          </Grid>
        </div>

      </main>
    </div>
  );
};

export default MessagesAPI;