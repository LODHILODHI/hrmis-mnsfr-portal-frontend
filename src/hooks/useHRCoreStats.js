import { useState, useEffect } from 'react';
import { 
  leaveTypesAPI, 
  contractTypesAPI, 
  payScalesAPI, 
  gradesAPI, 
  locationsAPI, 
  allowancesAPI, 
  deductionsAPI, 
  countriesAPI, 
  religionsAPI, 
  policiesAPI, 
  shiftsAPI, 
  announcementsAPI 
} from '../api/hrCore';

const useHRCoreStats = () => {
  const [stats, setStats] = useState({
    leaveTypes: 0,
    contractTypes: 0,
    payScales: 0,
    grades: 0,
    locations: 0,
    allowances: 0,
    deductions: 0,
    countries: 0,
    religions: 0,
    policies: 0,
    shifts: 0,
    announcements: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch all statistics in parallel
      const [
        leaveTypesRes,
        contractTypesRes,
        payScalesRes,
        gradesRes,
        locationsRes,
        allowancesRes,
        deductionsRes,
        countriesRes,
        religionsRes,
        policiesRes,
        shiftsRes,
        announcementsRes,
      ] = await Promise.allSettled([
        leaveTypesAPI.getAll({ page: 1, limit: 1 }),
        contractTypesAPI.getAll({ page: 1, limit: 1 }),
        payScalesAPI.getAll({ page: 1, limit: 1 }),
        gradesAPI.getAll({ page: 1, limit: 1 }),
        locationsAPI.getAll({ page: 1, limit: 1 }),
        allowancesAPI.getAll({ page: 1, limit: 1 }),
        deductionsAPI.getAll({ page: 1, limit: 1 }),
        countriesAPI.getAll({ page: 1, limit: 1 }),
        religionsAPI.getAll({ page: 1, limit: 1 }),
        policiesAPI.getAll({ page: 1, limit: 1 }),
        shiftsAPI.getAll({ page: 1, limit: 1 }),
        announcementsAPI.getAll({ page: 1, limit: 1 }),
      ]);

      // Extract total counts from responses
      const newStats = {
        leaveTypes: leaveTypesRes.status === 'fulfilled' ? (leaveTypesRes.value.data.data?.totalItems || 0) : 0,
        contractTypes: contractTypesRes.status === 'fulfilled' ? (contractTypesRes.value.data.data?.totalItems || 0) : 0,
        payScales: payScalesRes.status === 'fulfilled' ? (payScalesRes.value.data.data?.totalItems || 0) : 0,
        grades: gradesRes.status === 'fulfilled' ? (gradesRes.value.data.data?.totalItems || 0) : 0,
        locations: locationsRes.status === 'fulfilled' ? (locationsRes.value.data.data?.totalItems || 0) : 0,
        allowances: allowancesRes.status === 'fulfilled' ? (allowancesRes.value.data.data?.totalItems || 0) : 0,
        deductions: deductionsRes.status === 'fulfilled' ? (deductionsRes.value.data.data?.totalItems || 0) : 0,
        countries: countriesRes.status === 'fulfilled' ? (countriesRes.value.data.data?.totalItems || 0) : 0,
        religions: religionsRes.status === 'fulfilled' ? (religionsRes.value.data.data?.totalItems || 0) : 0,
        policies: policiesRes.status === 'fulfilled' ? (policiesRes.value.data.data?.totalItems || 0) : 0,
        shifts: shiftsRes.status === 'fulfilled' ? (shiftsRes.value.data.data?.totalItems || 0) : 0,
        announcements: announcementsRes.status === 'fulfilled' ? (announcementsRes.value.data.data?.totalItems || 0) : 0,
      };

      setStats(newStats);
    } catch (err) {
      setError(err.message || 'Failed to fetch statistics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return { stats, loading, error, refetch: fetchStats };
};

export default useHRCoreStats;
