import React, { useState, useCallback, useContext, useEffect } from "react";
import { toast } from "react-toastify";
import { add, format, parseISO } from "date-fns";

import Menu from "@material-ui/core/Menu";
import MenuItem from "@material-ui/core/MenuItem";
import PopupState, { bindTrigger, bindMenu } from "material-ui-popup-state";
import { makeStyles } from "@material-ui/core/styles";
import { green } from "@material-ui/core/colors";
import {
  Button,
  TableBody,
  TableRow,
  TableCell,
  IconButton,
  Table,
  TableHead,
  Paper,
  Tooltip,
  Typography,
  CircularProgress,
  Box,
  Card,
  CardContent,
} from "@material-ui/core";
import {
  Edit,
  CheckCircle,
  SignalCellularConnectedNoInternet2Bar,
  SignalCellularConnectedNoInternet0Bar,
  SignalCellular4Bar,
  CropFree,
  DeleteOutline,
  Facebook,
  Instagram,
  WhatsApp,
} from "@material-ui/icons";

import FacebookLogin from "react-facebook-login/dist/facebook-login-render-props";

import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";
import TableRowSkeleton from "../../components/TableRowSkeleton";

import api from "../../services/api";
import WhatsAppModal from "../../components/WhatsAppModal";
import ConfirmationModal from "../../components/ConfirmationModal";
import QrcodeModal from "../../components/QrcodeModal";
import { i18n } from "../../translate/i18n";
import { WhatsAppsContext } from "../../context/WhatsApp/WhatsAppsContext";
import toastError from "../../errors/toastError";
import formatSerializedId from "../../utils/formatSerializedId";
import { AuthContext } from "../../context/Auth/AuthContext";
import usePlans from "../../hooks/usePlans";
import { useHistory } from "react-router-dom/cjs/react-router-dom.min";
import ForbiddenPage from "../../components/ForbiddenPage";
import { Can } from "../../components/Can";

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
  headerActions: {
    display: "flex",
    gap: "12px",
    alignItems: "center",
  },
  mainPaper: {
    background: "#ffffff",
    border: "1px solid #e0e0e0",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
    overflowY: "auto",
  },
  customTableCell: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  tooltip: {
    backgroundColor: "#f5f5f9",
    color: "rgba(0, 0, 0, 0.87)",
    fontSize: "14px",
    border: "1px solid #dadde9",
    maxWidth: 450,
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  tooltipPopper: {
    textAlign: "center",
  },
  buttonProgress: {
    color: green[500],
  },
  modernButton: {
    padding: "10px 24px",
    background: "linear-gradient(135deg, #0D3999 0%, #0A2C7A 100%)",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.3s ease",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    boxShadow: "0 2px 6px rgba(13, 57, 153, 0.3)",
    textTransform: "none",
    "&:hover": {
      transform: "translateY(-2px)",
      boxShadow: "0 4px 12px rgba(13, 57, 153, 0.4)",
    },
    "&:active": {
      transform: "translateY(0)",
    },
  },
  outlinedButton: {
    padding: "8px 20px",
    background: "#ffffff",
    color: "#0D3999",
    border: "2px solid #0D3999",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.2s ease",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    textTransform: "none",
    "&:hover": {
      background: "#0D3999",
      color: "#ffffff",
    },
  },
  secondaryButton: {
    padding: "8px 20px",
    background: "#ffffff",
    color: "#dc2626",
    border: "2px solid #dc2626",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.2s ease",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    textTransform: "none",
    "&:hover": {
      background: "#dc2626",
      color: "#ffffff",
    },
  },
  disabledButton: {
    padding: "8px 20px",
    background: "#f5f5f5",
    color: "#999999",
    border: "2px solid #e0e0e0",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: 600,
    cursor: "not-allowed",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    textTransform: "none",
  },
  tableContainer: {
    background: "#ffffff",
    borderRadius: "12px",
    overflow: "hidden",
  },
  modernTable: {
    width: "100%",
    borderCollapse: "collapse",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    "& thead th": {
      padding: "16px",
      textAlign: "center",
      fontSize: "13px",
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
      textAlign: "center",
      fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    },
    "& tbody tr": {
      transition: "background 0.2s ease",
      "&:hover": {
        background: "#f9f9f9",
      },
    },
  },
  statusCard: {
    background: "#ffffff",
    border: "1px solid #e0e0e0",
    borderRadius: "12px",
    padding: "24px",
    marginBottom: "24px",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
    textAlign: "center",
  },
  statusTitle: {
    fontWeight: 700,
    fontSize: "18px",
    color: "#1a1a1a",
    marginBottom: "12px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  statusText: {
    fontSize: "14px",
    color: "#666666",
    marginBottom: "16px",
    fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  iconButton: {
    padding: "8px",
    borderRadius: "8px",
    transition: "all 0.2s ease",
    "&:hover": {
      background: "#f5f5f5",
      transform: "scale(1.1)",
    },
  },
  channelIcon: {
    width: "32px",
    height: "32px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto",
  },
  actionButtons: {
    display: "flex",
    gap: "8px",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
  },
  defaultBadge: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "6px 12px",
    borderRadius: "8px",
    background: "rgba(34, 197, 94, 0.1)",
    border: "1px solid rgba(34, 197, 94, 0.3)",
  },
}));

function CircularProgressWithLabel(props) {
  return (
    <Box position="relative" display="inline-flex">
      <CircularProgress variant="determinate" {...props} />
      <Box
        top={0}
        left={0}
        bottom={0}
        right={0}
        position="absolute"
        display="flex"
        alignItems="center"
        justifyContent="center"
      >
        <Typography
          variant="caption"
          component="div"
          color="textSecondary"
        >{`${Math.round(props.value)}%`}</Typography>
      </Box>
    </Box>
  );
}

const CustomToolTip = ({ title, content, children }) => {
  const classes = useStyles();

  return (
    <Tooltip
      arrow
      classes={{
        tooltip: classes.tooltip,
        popper: classes.tooltipPopper,
      }}
      title={
        <React.Fragment>
          <Typography gutterBottom color="inherit">
            {title}
          </Typography>
          {content && <Typography>{content}</Typography>}
        </React.Fragment>
      }
    >
      {children}
    </Tooltip>
  );
};

const IconChannel = (channel) => {
  switch (channel) {
    case "facebook":
      return <Facebook style={{ color: "#3b5998", fontSize: "28px" }} />;
    case "instagram":
      return <Instagram style={{ color: "#e1306c", fontSize: "28px" }} />;
    case "whatsapp":
      return <WhatsApp style={{ color: "#25d366", fontSize: "28px" }} />;
    default:
      return "error";
  }
};
const Connections = () => {
  const classes = useStyles();

  const { whatsApps, loading } = useContext(WhatsAppsContext);
  const [whatsAppModalOpen, setWhatsAppModalOpen] = useState(false);
  const [statusImport, setStatusImport] = useState([]);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [selectedWhatsApp, setSelectedWhatsApp] = useState(null);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const history = useHistory();
  const confirmationModalInitialState = {
    action: "",
    title: "",
    message: "",
    whatsAppId: "",
    open: false,
  };
  const [confirmModalInfo, setConfirmModalInfo] = useState(
    confirmationModalInitialState
  );
  const [planConfig, setPlanConfig] = useState(false);
  const [supportWhatsapp, setSupportWhatsapp] = useState("");

  const { user, socket } = useContext(AuthContext);
  const companyId = user.companyId;
  const { getPlanCompany } = usePlans();

  useEffect(() => {
    async function fetchData() {
      const planConfigs = await getPlanCompany(undefined, companyId);
      setPlanConfig(planConfigs);
    }
    fetchData();
  }, []);

  const responseFacebook = (response) => {
    if (response.status !== "unknown") {
      const { accessToken, userID } = response;

      api
        .post("/facebook", {
          facebookUserId: userID,
          facebookUserToken: accessToken,
        })
        .then((response) => {
          toast.success(i18n.t("connections.facebook.success"));
        })
        .catch((error) => {
          toastError(error);
        });
    }
  };

  const responseInstagram = (response) => {
    if (response.status !== "unknown") {
      const { accessToken, userID } = response;

      api
        .post("/facebook", {
          addInstagram: true,
          facebookUserId: userID,
          facebookUserToken: accessToken,
        })
        .then((response) => {
          toast.success(i18n.t("connections.facebook.success"));
        })
        .catch((error) => {
          toastError(error);
        });
    }
  };

  useEffect(() => {
    socket.on(`importMessages-${user.companyId}`, (data) => {
      if (data.action === "refresh") {
        setStatusImport([]);
        history.go(0);
      }
      if (data.action === "update") {
        setStatusImport(data.status);
      }
    });
  }, [whatsApps]);

  useEffect(() => {
    const fetchSupportWhatsapp = async () => {
      try {
        const { data } = await api.get("/global-config/public-branding");

        const fromPanel = data?.loginWhatsapp;
        const fromEnv = process.env.REACT_APP_NUMBER_SUPPORT
          ? `https://wa.me/${process.env.REACT_APP_NUMBER_SUPPORT}`
          : "";

        setSupportWhatsapp(fromPanel || fromEnv);
      } catch (err) {
        console.error("Erro ao carregar número de suporte:", err);

        if (process.env.REACT_APP_NUMBER_SUPPORT) {
          setSupportWhatsapp(
            `https://wa.me/${process.env.REACT_APP_NUMBER_SUPPORT}`
          );
        }
      }
    };

    fetchSupportWhatsapp();
  }, []);

  const handleStartWhatsAppSession = async (whatsAppId) => {
    try {
      await api.post(`/whatsappsession/${whatsAppId}`);
    } catch (err) {
      toastError(err);
    }
  };

  const handleRequestNewQrCode = async (whatsAppId) => {
    try {
      await api.put(`/whatsappsession/${whatsAppId}`);
    } catch (err) {
      toastError(err);
    }
  };

  const handleOpenWhatsAppModal = () => {
    setSelectedWhatsApp(null);
    setWhatsAppModalOpen(true);
  };

  const handleCloseWhatsAppModal = useCallback(() => {
    setWhatsAppModalOpen(false);
    setSelectedWhatsApp(null);
  }, [setSelectedWhatsApp, setWhatsAppModalOpen]);

  const handleOpenQrModal = (whatsApp) => {
    setSelectedWhatsApp(whatsApp);
    setQrModalOpen(true);
  };

  const handleCloseQrModal = useCallback(() => {
    setSelectedWhatsApp(null);
    setQrModalOpen(false);
  }, [setQrModalOpen, setSelectedWhatsApp]);

  const handleEditWhatsApp = (whatsApp) => {
    setSelectedWhatsApp(whatsApp);
    setWhatsAppModalOpen(true);
  };

  const openInNewTab = (url) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleOpenConfirmationModal = (action, whatsAppId) => {
    if (action === "disconnect") {
      setConfirmModalInfo({
        action: action,
        title: i18n.t("connections.confirmationModal.disconnectTitle"),
        message: i18n.t("connections.confirmationModal.disconnectMessage"),
        whatsAppId: whatsAppId,
      });
    }

    if (action === "delete") {
      setConfirmModalInfo({
        action: action,
        title: i18n.t("connections.confirmationModal.deleteTitle"),
        message: i18n.t("connections.confirmationModal.deleteMessage"),
        whatsAppId: whatsAppId,
      });
    }
    if (action === "closedImported") {
      setConfirmModalInfo({
        action: action,
        title: i18n.t("connections.confirmationModal.closedImportedTitle"),
        message: i18n.t("connections.confirmationModal.closedImportedMessage"),
        whatsAppId: whatsAppId,
      });
    }
    setConfirmModalOpen(true);
  };

  const handleSubmitConfirmationModal = async () => {
    if (confirmModalInfo.action === "disconnect") {
      try {
        await api.delete(`/whatsappsession/${confirmModalInfo.whatsAppId}`);
      } catch (err) {
        toastError(err);
      }
    }

    if (confirmModalInfo.action === "delete") {
      try {
        await api.delete(`/whatsapp/${confirmModalInfo.whatsAppId}`);
        toast.success(i18n.t("connections.toasts.deleted"));
      } catch (err) {
        toastError(err);
      }
    }
    if (confirmModalInfo.action === "closedImported") {
      try {
        await api.post(`/closedimported/${confirmModalInfo.whatsAppId}`);
        toast.success(i18n.t("connections.toasts.closedimported"));
      } catch (err) {
        toastError(err);
      }
    }

    setConfirmModalInfo(confirmationModalInitialState);
  };

  const renderImportButton = (whatsApp) => {
    if (whatsApp?.statusImportMessages === "renderButtonCloseTickets") {
      return (
        <Button
          size="small"
          variant="outlined"
          className={classes.outlinedButton}
          onClick={() => {
            handleOpenConfirmationModal("closedImported", whatsApp.id);
          }}
        >
          {i18n.t("connections.buttons.closedImported")}
        </Button>
      );
    }

    if (whatsApp?.importOldMessages) {
      let isTimeStamp = !isNaN(
        new Date(Math.floor(whatsApp?.statusImportMessages)).getTime()
      );

      if (isTimeStamp) {
        const ultimoStatus = new Date(
          Math.floor(whatsApp?.statusImportMessages)
        ).getTime();
        const dataLimite = +add(ultimoStatus, { seconds: +35 }).getTime();
        if (dataLimite > new Date().getTime()) {
          return (
            <Button
              disabled
              size="small"
              className={classes.disabledButton}
              endIcon={
                <CircularProgress
                  size={12}
                  className={classes.buttonProgress}
                />
              }
            >
              {i18n.t("connections.buttons.preparing")}
            </Button>
          );
        }
      }
    }
  };

  const renderActionButtons = (whatsApp) => {
    return (
      <div className={classes.actionButtons}>
        {whatsApp.status === "qrcode" && (
          <Can
            role={
              user.profile === "user" && user.allowConnections === "enabled"
                ? "admin"
                : user.profile
            }
            perform="connections-page:addConnection"
            yes={() => (
              <Button
                size="small"
                className={classes.modernButton}
                onClick={() => handleOpenQrModal(whatsApp)}
              >
                {i18n.t("connections.buttons.qrcode")}
              </Button>
            )}
          />
        )}
        {whatsApp.status === "DISCONNECTED" && (
          <Can
            role={
              user.profile === "user" && user.allowConnections === "enabled"
                ? "admin"
                : user.profile
            }
            perform="connections-page:addConnection"
            yes={() => (
              <>
                <Button
                  size="small"
                  className={classes.outlinedButton}
                  onClick={() => handleStartWhatsAppSession(whatsApp.id)}
                >
                  {i18n.t("connections.buttons.tryAgain")}
                </Button>
                <Button
                  size="small"
                  className={classes.secondaryButton}
                  onClick={() => handleRequestNewQrCode(whatsApp.id)}
                >
                  {i18n.t("connections.buttons.newQr")}
                </Button>
              </>
            )}
          />
        )}
        {(whatsApp.status === "CONNECTED" ||
          whatsApp.status === "PAIRING" ||
          whatsApp.status === "TIMEOUT") && (
          <Can
            role={user.profile}
            perform="connections-page:addConnection"
            yes={() => (
              <>
                <Button
                  size="small"
                  className={classes.secondaryButton}
                  onClick={() => {
                    handleOpenConfirmationModal("disconnect", whatsApp.id);
                  }}
                >
                  {i18n.t("connections.buttons.disconnect")}
                </Button>
                {renderImportButton(whatsApp)}
              </>
            )}
          />
        )}
        {whatsApp.status === "OPENING" && (
          <Button size="small" disabled className={classes.disabledButton}>
            {i18n.t("connections.buttons.connecting")}
          </Button>
        )}
      </div>
    );
  };

  const renderStatusToolTips = (whatsApp) => {
    return (
      <div className={classes.customTableCell}>
        {whatsApp.status === "DISCONNECTED" && (
          <CustomToolTip
            title={i18n.t("connections.toolTips.disconnected.title")}
            content={i18n.t("connections.toolTips.disconnected.content")}
          >
            <SignalCellularConnectedNoInternet0Bar color="secondary" />
          </CustomToolTip>
        )}
        {whatsApp.status === "OPENING" && (
          <CircularProgress size={24} className={classes.buttonProgress} />
        )}
        {whatsApp.status === "qrcode" && (
          <CustomToolTip
            title={i18n.t("connections.toolTips.qrcode.title")}
            content={i18n.t("connections.toolTips.qrcode.content")}
          >
            <CropFree />
          </CustomToolTip>
        )}
        {whatsApp.status === "CONNECTED" && (
          <CustomToolTip
            title={i18n.t("connections.toolTips.connected.title")}
          >
            <SignalCellular4Bar style={{ color: green[500] }} />
          </CustomToolTip>
        )}
        {(whatsApp.status === "TIMEOUT" || whatsApp.status === "PAIRING") && (
          <CustomToolTip
            title={i18n.t("connections.toolTips.timeout.title")}
            content={i18n.t("connections.toolTips.timeout.content")}
          >
            <SignalCellularConnectedNoInternet2Bar color="secondary" />
          </CustomToolTip>
        )}
      </div>
    );
  };

  const restartWhatsapps = async () => {
    try {
      await api.post(`/whatsapp-restart/`);
      toast.success(i18n.t("connections.waitConnection"));
    } catch (err) {
      toastError(err);
    }
  };

  return (
    <div style={{ backgroundColor: "#f5f5f5", minHeight: "100vh", fontFamily: "'Ubuntu', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <ConfirmationModal
        title={confirmModalInfo.title}
        open={confirmModalOpen}
        onClose={setConfirmModalOpen}
        onConfirm={handleSubmitConfirmationModal}
      >
        {confirmModalInfo.message}
      </ConfirmationModal>
      {qrModalOpen && (
        <QrcodeModal
          open={qrModalOpen}
          onClose={handleCloseQrModal}
          whatsAppId={!whatsAppModalOpen && selectedWhatsApp?.id}
        />
      )}
      <WhatsAppModal
        open={whatsAppModalOpen}
        onClose={handleCloseWhatsAppModal}
        whatsAppId={!qrModalOpen && selectedWhatsApp?.id}
      />
      
      {user.profile === "user" && user.allowConnections === "disabled" ? (
        <ForbiddenPage />
      ) : (
        <>
          <header className={classes.header}>
            <div className={classes.headerContent}>
              <div className={classes.headerText}>
                <Typography className={classes.headerTitle}>
                  {i18n.t("connections.title")} ({whatsApps.length})
                </Typography>
                <Typography className={classes.headerSubtitle}>
                  Gerencie suas conexões e canais de atendimento
                </Typography>
              </div>
              <div className={classes.headerActions}>
                <Button
                  className={classes.modernButton}
                  onClick={restartWhatsapps}
                >
                  {i18n.t("connections.restartConnections")}
                </Button>

                <Button
                  className={classes.modernButton}
                  onClick={() => openInNewTab(supportWhatsapp)}
                >
                  {i18n.t("connections.callSupport")}
                </Button>

                <PopupState variant="popover" popupId="demo-popup-menu">
                  {(popupState) => (
                    <React.Fragment>
                      <Can
                        role={user.profile}
                        perform="connections-page:addConnection"
                        yes={() => (
                          <>
                            <Button
                              className={classes.modernButton}
                              {...bindTrigger(popupState)}
                            >
                              {i18n.t("connections.newConnection")}
                            </Button>
                            <Menu {...bindMenu(popupState)}>
                              <MenuItem
                                disabled={
                                  planConfig?.plan?.useWhatsapp ? false : true
                                }
                                onClick={() => {
                                  handleOpenWhatsAppModal();
                                  popupState.close();
                                }}
                              >
                                <WhatsApp
                                  fontSize="small"
                                  style={{
                                    marginRight: "10px",
                                    color: "#25D366",
                                  }}
                                />
                                WhatsApp
                              </MenuItem>
                              <FacebookLogin
                                appId={process.env.REACT_APP_FACEBOOK_APP_ID}
                                autoLoad={false}
                                fields="name,email,picture"
                                version="9.0"
                                scope={
                                  process.env.REACT_APP_REQUIRE_BUSINESS_MANAGEMENT?.toUpperCase() ===
                                  "TRUE"
                                    ? "public_profile,pages_messaging,pages_show_list,pages_manage_metadata,pages_read_engagement,business_management"
                                    : "public_profile,pages_messaging,pages_show_list,pages_manage_metadata,pages_read_engagement"
                                }
                                callback={responseFacebook}
                                render={(renderProps) => (
                                  <MenuItem
                                    disabled={
                                      planConfig?.plan?.useFacebook
                                        ? false
                                        : true
                                    }
                                    onClick={renderProps.onClick}
                                  >
                                    <Facebook
                                      fontSize="small"
                                      style={{
                                        marginRight: "10px",
                                        color: "#3b5998",
                                      }}
                                    />
                                    Facebook
                                  </MenuItem>
                                )}
                              />
                              <FacebookLogin
                                appId={process.env.REACT_APP_FACEBOOK_APP_ID}
                                autoLoad={false}
                                fields="name,email,picture"
                                version="9.0"
                                scope={
                                  process.env.REACT_APP_REQUIRE_BUSINESS_MANAGEMENT?.toUpperCase() ===
                                  "TRUE"
                                    ? "public_profile,instagram_basic,instagram_manage_messages,pages_messaging,pages_show_list,pages_manage_metadata,pages_read_engagement,business_management"
                                    : "public_profile,instagram_basic,instagram_manage_messages,pages_messaging,pages_show_list,pages_manage_metadata,pages_read_engagement"
                                }
                                callback={responseInstagram}
                                render={(renderProps) => (
                                  <MenuItem
                                    disabled={
                                      planConfig?.plan?.useInstagram
                                        ? false
                                        : true
                                    }
                                    onClick={renderProps.onClick}
                                  >
                                    <Instagram
                                      fontSize="small"
                                      style={{
                                        marginRight: "10px",
                                        color: "#e1306c",
                                      }}
                                    />
                                    Instagram
                                  </MenuItem>
                                )}
                              />
                            </Menu>
                          </>
                        )}
                      />
                    </React.Fragment>
                  )}
                </PopupState>
              </div>
            </div>
          </header>

          <main className={classes.container}>
            {statusImport?.all ? (
              <div className={classes.statusCard}>
                <Typography className={classes.statusTitle}>
                  {statusImport?.this === -1
                    ? i18n.t("connections.buttons.preparing")
                    : i18n.t("connections.buttons.importing")}
                </Typography>
                {statusImport?.this === -1 ? (
                  <Typography className={classes.statusText}>
                    <CircularProgress size={24} />
                  </Typography>
                ) : (
                  <>
                    <Typography className={classes.statusText}>
                      {`${i18n.t(
                        `connections.typography.processed`
                      )} ${statusImport?.this} ${i18n.t(
                        `connections.typography.in`
                      )} ${statusImport?.all}  ${i18n.t(
                        `connections.typography.date`
                      )}: ${statusImport?.date} `}
                    </Typography>
                    <CircularProgressWithLabel
                      style={{ margin: "auto" }}
                      value={
                        (statusImport?.this / statusImport?.all) * 100
                      }
                    />
                  </>
                )}
              </div>
            ) : null}

            <Paper className={classes.mainPaper} variant="outlined">
              <Table size="small" className={classes.modernTable}>
                <TableHead>
                  <TableRow>
                    <TableCell align="center">Channel</TableCell>
                    <TableCell align="center">
                      {i18n.t("connections.table.name")}
                    </TableCell>
                    <TableCell align="center">
                      {i18n.t("connections.table.number")}
                    </TableCell>
                    <TableCell align="center">
                      {i18n.t("connections.table.status")}
                    </TableCell>
                    <TableCell align="center">
                      {i18n.t("connections.table.session")}
                    </TableCell>
                    <TableCell align="center">
                      {i18n.t("connections.table.lastUpdate")}
                    </TableCell>
                    <TableCell align="center">
                      {i18n.t("connections.table.default")}
                    </TableCell>
                    <Can
                      role={
                        user.profile === "user" &&
                        user.allowConnections === "enabled"
                          ? "admin"
                          : user.profile
                      }
                      perform="connections-page:addConnection"
                      yes={() => (
                        <TableCell align="center">
                          {i18n.t("connections.table.actions")}
                        </TableCell>
                      )}
                    />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRowSkeleton />
                  ) : (
                    <>
                      {whatsApps?.length > 0 &&
                        whatsApps.map((whatsApp) => (
                          <TableRow key={whatsApp.id}>
                            <TableCell align="center">
                              <div className={classes.channelIcon}>
                                {IconChannel(whatsApp.channel)}
                              </div>
                            </TableCell>
                            <TableCell align="center">
                              <strong>{whatsApp.name}</strong>
                            </TableCell>
                            <TableCell align="center">
                              {whatsApp.number &&
                              whatsApp.channel === "whatsapp" ? (
                                <>{formatSerializedId(whatsApp.number)}</>
                              ) : (
                                whatsApp.number
                              )}
                            </TableCell>
                            <TableCell align="center">
                              {renderStatusToolTips(whatsApp)}
                            </TableCell>
                            <TableCell align="center">
                              {renderActionButtons(whatsApp)}
                            </TableCell>
                            <TableCell align="center">
                              {format(
                                parseISO(whatsApp.updatedAt),
                                "dd/MM/yy HH:mm"
                              )}
                            </TableCell>
                            <TableCell align="center">
                              {whatsApp.isDefault && (
                                <div className={classes.defaultBadge}>
                                  <CheckCircle style={{ color: green[500], fontSize: "20px" }} />
                                </div>
                              )}
                            </TableCell>
                            <Can
                              role={user.profile}
                              perform="connections-page:addConnection"
                              yes={() => (
                                <TableCell align="center">
                                  <div style={{ display: "flex", gap: "4px", justifyContent: "center" }}>
                                    <IconButton
                                      size="small"
                                      className={classes.iconButton}
                                      onClick={() =>
                                        handleEditWhatsApp(whatsApp)
                                      }
                                    >
                                      <Edit style={{ color: "#0D3999" }} />
                                    </IconButton>

                                    <IconButton
                                      size="small"
                                      className={classes.iconButton}
                                      onClick={(e) => {
                                        handleOpenConfirmationModal(
                                          "delete",
                                          whatsApp.id
                                        );
                                      }}
                                    >
                                      <DeleteOutline style={{ color: "#dc2626" }} />
                                    </IconButton>
                                  </div>
                                </TableCell>
                              )}
                            />
                          </TableRow>
                        ))}
                    </>
                  )}
                </TableBody>
              </Table>
            </Paper>
          </main>
        </>
      )}
    </div>
  );
};

export default Connections;