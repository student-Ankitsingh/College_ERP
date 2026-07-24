import { useEffect, useState } from "react";
import axios from "axios";

function PendingTable() {
  const [pendingStudents, setPendingStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  // FETCH PENDING FEES
  const fetchPendingFees = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        "https://college-erp-grqp.onrender.com/api/student/pending-payments",
        {
          headers: {
            authorization: token,
          },
        },
      );

      setPendingStudents(response.data);
    } catch (error) {
      console.log(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingFees();
  }, []);

  return (
    <div className="bg-white rounded-xl shadow-sm mt-8 border border-gray-200">
      {/* HEADER */}
      <div className="p-5 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-[18px] font-semibold text-gray-700">
          Pending Fee Students
        </h2>
      </div>

      {/* TABLE */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px]">
          <thead className="bg-gray-50">
            <tr className="text-left">
              <th className="p-4 text-sm font-semibold text-gray-600">
                Student Name
              </th>

              <th className="p-4 text-sm font-semibold text-gray-600">
                Enrollment
              </th>

              <th className="p-4 text-sm font-semibold text-gray-600">
                Course
              </th>

              <th className="p-4 text-sm font-semibold text-gray-600">
                Pending Amount
              </th>

              <th className="p-4 text-sm font-semibold text-gray-600">
                Status
              </th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5" className="text-center py-8 text-gray-500">
                  Loading...
                </td>
              </tr>
            ) : pendingStudents.length === 0 ? (
              <tr>
                <td colSpan="5" className="text-center py-8 text-gray-500">
                  No Pending Fees Found
                </td>
              </tr>
            ) : (
              pendingStudents.map((item) => (
                <tr
                  key={item._id}
                  className="border-t border-gray-200 hover:bg-gray-50"
                >
                  <td className="p-4 text-sm text-gray-700">
                    {item.studentId?.name}
                  </td>

                  <td className="p-4 text-sm text-gray-700">
                    {item.studentId?.enrollment}
                  </td>

                  <td className="p-4 text-sm text-gray-700">
                    {item.studentId?.course}
                  </td>

                  <td className="p-4 text-sm font-semibold text-red-500">
                    ₹ {item.pendingAmount}
                  </td>

                  <td className="p-4">
                    <span className="px-3 py-1 rounded-full text-xs bg-red-100 text-red-600">
                      Pending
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

export default PendingTable;
