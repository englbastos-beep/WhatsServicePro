import React, { useState, useEffect, useContext } from "react";
import MainContainer from "../../components/MainContainer";
import { makeStyles, Paper, Typography } from "@material-ui/core";
import SettingsIcon from "@material-ui/icons/Settings";
import ScheduleIcon from "@material-ui/icons/Schedule";
import BusinessIcon from "@material-ui/icons/Business";
import AttachMoneyIcon from "@material-ui/icons/AttachMoney";
import HelpIcon from "@material-ui/icons/Help";
import PaletteIcon from "@material-ui/icons/Palette";

import TabPanel from "../../components/TabPanel";
import SchedulesForm from "../../components/SchedulesForm";
import CompaniesManager from "../../components/CompaniesManager";
import PlansManager from "../../components/PlansManager";
import HelpsManager from "../../components/HelpsManager";
import Options from "../../components/Settings/Options";
import Whitelabel from "../../components/Settings/Whitelabel";

import { i18n } from "../../translate/i18n.js";
import { toast } from "react-toastify";

import useCompanies from "../../hooks/useCompanies";
import { AuthContext } from "../../context/Auth/AuthContext";

import OnlyForSuperUser from "../../components/OnlyForSuperUser";
import useCompanySettings from "../../hooks/useSettings/companySettings";
import useSettings from "../../hooks/useSettings";
import ForbiddenPage from "../../components/ForbiddenPage/index.js";

const useStyles = makeStyles((theme) => ({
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
    flexWrap: "wrap",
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
    "& svg": {
      color: "#ffffff",
    },
  },
  tabIcon: {
    fontSize: "20px",
  },
  contentPaper: {
    padding: "32px",
    backgroundColor: "#ffffff",
    boxShadow: "none",
    ...theme.scrollbarStyles,
    overflowY: "auto",
    maxHeight: "calc(100vh - 280px)",
  },
  tabPanelContainer: {
    width: "100%",
    maxHeight: "100%",
  },
}));

const SettingsCustom = () => {
  const classes = useStyles();
  const [tab, setTab] = useState("options");
  const [schedules, setSchedules] = useState([]);
  const [company, setCompany] = useState({});
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState({});
  const [settings, setSettings] = useState({});
  const [oldSettings, setOldSettings] = useState({});
  const [schedulesEnabled, setSchedulesEnabled] = useState(false);

  const { find, updateSchedules } = useCompanies();
  const { getAll: getAllSettings } = useCompanySettings();
  const { getAll: getAllSettingsOld } = useSettings();
  const { user, socket } = useContext(AuthContext);

  useEffect(() => {
    async function findData() {
      setLoading(true);
      try {
        const companyId = user.companyId;
        const company = await find(companyId);
        const settingList = await getAllSettings(companyId);
        const settingListOld = await getAllSettingsOld();

        setCompany(company);
        setSchedules(company.schedules);
        setSettings(settingList);
        setOldSettings(settingListOld);
        setSchedulesEnabled(settingList.scheduleType === "company");
        setCurrentUser(user);
      } catch (e) {
        toast.error(e);
      }
      setLoading(false);
    }
    findData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTabChange = (newValue) => {
    setTab(newValue);
  };

  const handleSubmitSchedules = async (data) => {
    setLoading(true);
    try {
      setSchedules(data);
      await updateSchedules({ id: company.id, schedules: data });
      toast.success("Horários atualizados com sucesso.");
    } catch (e) {
      toast.error(e);
    }
    setLoading(false);
  };

  const isSuper = () => {
    return currentUser.super;
  };

  return (
    <div className={classes.root}>
      {user.profile === "user" ? (
        <ForbiddenPage />
      ) : (
        <>
          {/* Header Section */}
          <header className={classes.header}>
            <div className={classes.headerContent}>
              <div className={classes.headerText}>
                <Typography className={classes.headerTitle}>
                  <SettingsIcon style={{ fontSize: "28px", color: "#0D3999" }} />
                  {i18n.t("settings.title")}
                </Typography>
                <Typography className={classes.headerSubtitle}>
                  Gerencie as configurações da sua plataforma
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

          {/* Main Container */}
          <main className={classes.container}>
            <Paper className={classes.mainPaper} elevation={0}>
              <div className={classes.filterTabs}>
                <button 
                  className={`${classes.filterTab} ${tab === "options" ? classes.filterTabActive : ''}`}
                  onClick={() => handleTabChange("options")}
                >
                  <SettingsIcon className={classes.tabIcon} />
                  {i18n.t("settings.tabs.options")}
                </button>

                {schedulesEnabled && (
                  <button 
                    className={`${classes.filterTab} ${tab === "schedules" ? classes.filterTabActive : ''}`}
                    onClick={() => handleTabChange("schedules")}
                  >
                    <ScheduleIcon className={classes.tabIcon} />
                    Horários
                  </button>
                )}

                {isSuper() && (
                  <button 
                    className={`${classes.filterTab} ${tab === "companies" ? classes.filterTabActive : ''}`}
                    onClick={() => handleTabChange("companies")}
                  >
                    <BusinessIcon className={classes.tabIcon} />
                    Empresas
                  </button>
                )}

                {isSuper() && (
                  <button 
                    className={`${classes.filterTab} ${tab === "plans" ? classes.filterTabActive : ''}`}
                    onClick={() => handleTabChange("plans")}
                  >
                    <AttachMoneyIcon className={classes.tabIcon} />
                    {i18n.t("settings.tabs.plans")}
                  </button>
                )}

                {isSuper() && (
                  <button 
                    className={`${classes.filterTab} ${tab === "helps" ? classes.filterTabActive : ''}`}
                    onClick={() => handleTabChange("helps")}
                  >
                    <HelpIcon className={classes.tabIcon} />
                    {i18n.t("settings.tabs.helps")}
                  </button>
                )}

                {isSuper() && (
                  <button 
                    className={`${classes.filterTab} ${tab === "whitelabel" ? classes.filterTabActive : ''}`}
                    onClick={() => handleTabChange("whitelabel")}
                  >
                    <PaletteIcon className={classes.tabIcon} />
                    Whitelabel
                  </button>
                )}
              </div>

              <Paper className={classes.contentPaper} elevation={0}>
                <TabPanel
                  className={classes.tabPanelContainer}
                  value={tab}
                  name={"schedules"}
                >
                  <SchedulesForm
                    loading={loading}
                    onSubmit={handleSubmitSchedules}
                    initialValues={schedules}
                  />
                </TabPanel>

                <OnlyForSuperUser
                  user={currentUser}
                  yes={() => (
                    <>
                      <TabPanel
                        className={classes.tabPanelContainer}
                        value={tab}
                        name={"companies"}
                      >
                        <CompaniesManager />
                      </TabPanel>

                      <TabPanel
                        className={classes.tabPanelContainer}
                        value={tab}
                        name={"plans"}
                      >
                        <PlansManager />
                      </TabPanel>

                      <TabPanel
                        className={classes.tabPanelContainer}
                        value={tab}
                        name={"helps"}
                      >
                        <HelpsManager />
                      </TabPanel>

                      <TabPanel
                        className={classes.tabPanelContainer}
                        value={tab}
                        name={"whitelabel"}
                      >
                        <Whitelabel settings={oldSettings} />
                      </TabPanel>
                    </>
                  )}
                />

                <TabPanel
                  className={classes.tabPanelContainer}
                  value={tab}
                  name={"options"}
                >
                  <Options
                    settings={settings}
                    oldSettings={oldSettings}
                    user={currentUser}
                    scheduleTypeChanged={(value) =>
                      setSchedulesEnabled(value === "company")
                    }
                  />
                </TabPanel>
              </Paper>
            </Paper>
          </main>
        </>
      )}
    </div>
  );
};

export default SettingsCustom;