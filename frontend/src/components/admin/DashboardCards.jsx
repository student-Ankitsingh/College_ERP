import { useEffect, useState } from "react";
import axios from "axios";

function DashboardCards() {
  const [stats, setStats] = useState({});

  const getStats = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/student/stats`,
        {
          headers: {
            authorization: `Bearer ${token}`,
          },
        },
      );

      setStats(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    getStats();
  }, []);

  return (
    <div className="grid grid-cols-4 gap-5">
      <div className="bg-white rounded-xl shadow p-5">
        <p>Total Students</p>

        <h2 className="text-3xl font-bold text-blue-500">
          {stats.totalStudents}
        </h2>
      </div>

      <div className="bg-white rounded-xl shadow p-5">
        <p>Total Income</p>

        <h2 className="text-3xl font-bold text-green-600">
          ₹{stats.totalIncome}
        </h2>
      </div>

      <div className="bg-white rounded-xl shadow p-5">
        <p>Pending Fees</p>

        <h2 className="text-3xl font-bold text-red-500">
          ₹{stats.totalPending}
        </h2>
      </div>

      <div className="bg-white rounded-xl shadow p-5">
        <p>Paid Students</p>

        <h2 className="text-3xl font-bold text-purple-600">
          {stats.paidStudents}
        </h2>
      </div>
    </div>
  );
}

export default DashboardCards;
