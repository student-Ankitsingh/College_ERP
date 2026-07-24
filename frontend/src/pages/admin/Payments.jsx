import { useEffect, useState } from "react";
import axios from "axios";

import { IndianRupee, Search, CheckCircle, Clock3, Wallet } from "lucide-react";

function Payments() {
  const [payments, setPayments] = useState([]);

  const [filteredPayments, setFilteredPayments] = useState([]);

  const [stats, setStats] = useState({
    totalCollection: 0,
    pendingAmount: 0,
    completed: 0,
  });

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);

  const fetchPayments = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        "https://college-erp-grqp.onrender.com/api/student/pending-payments",
        {
          headers: {
            authorization: `Bearer ${token}`,
          },
        },
      );

      const paymentData = response.data.payments;

      setPayments(paymentData);

      setFilteredPayments(paymentData);

      const totalCollection = paymentData.reduce(
        (sum, item) => sum + (item.totalPayingAmt || 0),
        0,
      );

      const pendingAmount = paymentData.reduce(
        (sum, item) => sum + (item.pendingAmount || 0),
        0,
      );

      const completed = paymentData.filter(
        (item) => item.status === "paid",
      ).length;

      setStats({
        totalCollection,
        pendingAmount,
        completed,
      });
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  useEffect(() => {
    const data = payments.filter(
      (item) =>
        item.studentId?.name?.toLowerCase().includes(search.toLowerCase()) ||
        item.studentId?.enrollment
          ?.toLowerCase()
          .includes(search.toLowerCase()),
    );

    setFilteredPayments(data);
  }, [search, payments]);

  return (
    <div className="w-full bg-gray-100">
      {/* HEADER */}

      <div className="bg-white rounded-2xl border p-5 mb-5">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-[#1496e8]">Payments</h1>

            <p className="text-gray-500 text-sm">Manage student fee payments</p>
          </div>

          <div className="w-[320px] h-[45px] border rounded-xl flex items-center px-3">
            <Search size={18} />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search payment..."
              className="w-full outline-none px-2"
            />
          </div>
        </div>
      </div>

      {/* CARDS */}

      <div className="grid md:grid-cols-3 gap-4 mb-5">
        <div className="bg-white p-5 rounded-2xl border">
          <p className="text-gray-500">Total Collection</p>

          <h2 className="text-3xl font-bold text-green-600">
            ₹{stats.totalCollection}
          </h2>
        </div>

        <div className="bg-white p-5 rounded-2xl border">
          <p className="text-gray-500">Pending Amount</p>

          <h2 className="text-3xl font-bold text-red-500">
            ₹{stats.pendingAmount}
          </h2>
        </div>

        <div className="bg-white p-5 rounded-2xl border">
          <p className="text-gray-500">Completed Payments</p>

          <h2 className="text-3xl font-bold text-[#1496e8]">
            {stats.completed}
          </h2>
        </div>
      </div>

      {/* TABLE */}

      <div className="bg-white rounded-2xl border overflow-hidden">
        <div className="p-5 border-b">
          <h2 className="text-lg font-bold">Payment Records</h2>
        </div>

        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-4 text-left">Student</th>

              <th className="p-4">Enrollment</th>

              <th className="p-4">Total Fees</th>

              <th className="p-4">Paid</th>

              <th className="p-4">Pending</th>

              <th className="p-4">Status</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="text-center p-10">
                  Loading...
                </td>
              </tr>
            ) : (
              filteredPayments.map((payment) => (
                <tr key={payment._id} className="border-t">
                  <td className="p-4">{payment.studentId?.name}</td>

                  <td className="p-4">{payment.studentId?.enrollment}</td>

                  <td className="p-4">₹{payment.totalFees}</td>

                  <td className="p-4 text-green-600">₹{payment.totalPayingAmt}</td>

                  <td className="p-4 text-red-500">₹{payment.pendingAmount}</td>

                  <td className="p-4">
                    <span className="px-3 py-1 rounded-full bg-green-100 text-green-600 text-xs">
                      {payment.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Payments;
