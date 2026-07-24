import { ChevronDown, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function FeePayment() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    feeSession: "",
    institute: "",
    studentName: "",
    fatherName: "",
    enrolmentNo: "",
    regNo: "",
    receiptNo: "",
    feeType: "",
    batchYear: "",
    course: "",
    branch: "",
    semester: "",
    scholarNo: "",
    paymentId: "",
    pendingAmount: 0,
    totalFees: 0,
    yearSelected: "",
    netPayingAmt: "",
    adjustAmount: false,
    totalPayingAmt: "",
  });

  useEffect(() => {
    fetchFeeDetails();
  }, []);

  const fetchFeeDetails = async () => {
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/student/fee-details`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const { student, payment } = res.data;

      setFormData((prev) => ({
        ...prev,

        feeSession: payment?.feeSession || "",
        institute: payment?.institute || "",

        studentName: student?.name || "",

        fatherName: student?.fatherName || "",

        enrolmentNo: student?.enrollment || "",

        regNo: student?.regNo || "",

        receiptNo: payment?.receiptNo || "",

        feeType: payment?.feeType || "",

        batchYear: payment?.batchYear || "",

        course: student?.course || "",

        branch: student?.branch || "",

        semester: student?.semester || "",

        scholarNo: student?.scholarNumber || "",

        paymentId: payment?.paymentId || "",

        pendingAmount: payment?.pendingAmount || 0,

        totalFees: payment?.totalFees || 0,

        yearSelected: payment?.yearSelected || "",

        netPayingAmt: payment?.netPayingAmt || "",

        adjustAmount: payment?.adjustAmount || false,

        totalPayingAmt: payment?.totalPayingAmt || "",
      }));
    } catch (err) {
      console.log(err);

      if (err.response?.status === 401) {
        localStorage.clear();
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handlePayNow = async () => {
    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/student/pay`,
        {
          paymentId: formData.paymentId,
          yearSelected: formData.yearSelected,
          netPayingAmt: Number(formData.netPayingAmt),
          adjustAmount: formData.adjustAmount,
          totalPayingAmt: Number(formData.totalPayingAmt),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      alert(res.data.message);

      fetchFeeDetails();
    } catch (err) {
      alert(err.response?.data?.message || "Payment Failed");
    }
  };

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center text-xl font-semibold">
        Loading...
      </div>
    );
  }
  return (
    <div className="w-full h-screen bg-[#efefef] overflow-hidden">
      {/* HEADER */}
      <div className="h-[50px] bg-[#1496e8] flex items-center justify-between px-4">
        {/* LEFT */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-white overflow-hidden flex items-center justify-center">
            <img
              src="https://cdn-icons-png.flaticon.com/512/3135/3135755.png"
              alt="logo"
              className="w-5"
            />
          </div>

          <h1 className="text-white text-[14px] md:text-[18px] font-normal">
            MILLENNIUM INSTITUTE OF TECHNOLOGY
          </h1>
        </div>

        {/* RIGHT */}
        <div className="flex items-center gap-4 text-white text-[13px]">
          <span>{formData.studentName}</span>

          <button
            onClick={logout}
            className="flex items-center gap-2 bg-red-500 hover:bg-red-600 px-3 py-1 rounded"
          >
            <LogOut size={15} />
            Logout
          </button>
        </div>
      </div>

      {/* BODY */}
      <div className="flex h-[calc(100vh-50px)]">
        {/* SIDEBAR */}
        <div className="w-[250px] bg-[#1496e8] text-white">
          {[
            "General Information",
            "Fee Details",
            "Library Info",
            "Change Setting",
            "Grievances",
          ].map((item, index) => (
            <div
              key={index}
              className="h-[60px] flex items-center justify-between px-5 border-b border-white/20"
            >
              <span className="text-[15px]">{item}</span>

              <ChevronDown size={15} />
            </div>
          ))}
        </div>

        {/* RIGHT CONTENT */}
        <div className="flex-1 p-3 overflow-hidden">
          <div className="bg-[#f7f7f7] border border-gray-300 rounded-sm p-3 h-full overflow-auto">
            {/* TITLE */}
            <h1 className="text-[20px] font-semibold text-[#1f3d6d] mb-2">
              Online Fee Payment
            </h1>

            {/* NOTE */}
            <div className="border border-[#597bb2] bg-white p-2 mb-3">
              <p className="text-[#0000ff] italic font-bold text-[11px] leading-5">
                Important Note : Please make sure to make the online payment by
                using broadband/wifi internet connection only.
              </p>
            </div>

            {/* FORM */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* LEFT */}
              <div className="space-y-2">
                <div className="grid grid-cols-2 items-center gap-2">
                  <label className="text-[13px]">Fee Session</label>

                  <select
                    className="border border-gray-500 h-[30px] px-2 text-[12px]"
                    value={formData.feeSession}
                    disabled
                  >
                    <option>{formData.feeSession}</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 items-center gap-2">
                  <label className="text-[13px]">Institute</label>

                  <select
                    className="border border-gray-500 h-[30px] px-2 text-[12px]"
                    value={formData.institute}
                    disabled
                  >
                    <option>{formData.institute}</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 items-center gap-2">
                  <label className="text-[13px]">Student Name</label>

                  <input
                    type="text"
                    value={formData.studentName}
                    readOnly
                    className="border border-gray-500 h-[30px] px-2 text-[12px]"
                  />
                </div>

                <div className="grid grid-cols-2 items-center gap-2">
                  <label className="text-[13px]">Father Name</label>

                  <input
                    type="text"
                    value={formData.fatherName}
                    readOnly
                    className="border border-gray-500 h-[30px] px-2 text-[12px]"
                  />
                </div>

                <div className="grid grid-cols-2 items-center gap-2">
                  <label className="text-[13px]">Enrollment No.</label>

                  <input
                    type="text"
                    value={formData.enrolmentNo}
                    readOnly
                    className="border border-gray-500 h-[30px] px-2 text-[12px]"
                  />
                </div>

                <div className="grid grid-cols-2 items-center gap-2">
                  <label className="text-[13px]">Reg. No.</label>

                  <input
                    type="text"
                    value={formData.regNo}
                    readOnly
                    className="border border-gray-500 h-[30px] px-2 text-[12px]"
                  />
                </div>
              </div>

              {/* RIGHT */}
              <div className="space-y-2">
                <div className="grid grid-cols-2 items-center gap-2">
                  <label className="text-[13px]">Receipt No.</label>

                  <input
                    type="text"
                    value={formData.receiptNo}
                    readOnly
                    className="border border-gray-500 h-[30px] px-2 text-[12px]"
                  />
                </div>

                <div className="grid grid-cols-2 items-center gap-2">
                  <label className="text-[13px]">Fee Type</label>

                  <select
                    className="border border-gray-500 h-[30px] px-2 text-[12px]"
                    value={formData.feeType}
                    disabled
                  >
                    <option>{formData.feeType}</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 items-center gap-2">
                  <label className="text-[13px]">Batch Year</label>

                  <input
                    type="text"
                    value={formData.batchYear}
                    readOnly
                    className="border border-gray-500 h-[30px] px-2 text-[12px]"
                  />
                </div>

                <div className="grid grid-cols-2 items-center gap-2">
                  <label className="text-[13px]">Course</label>

                  <input
                    type="text"
                    value={formData.course}
                    readOnly
                    className="border border-gray-500 h-[30px] px-2 text-[12px]"
                  />
                </div>

                <div className="grid grid-cols-2 items-center gap-2">
                  <label className="text-[13px]">Branch</label>

                  <input
                    type="text"
                    value={formData.branch}
                    readOnly
                    className="border border-gray-500 h-[30px] px-2 text-[12px]"
                  />
                </div>

                <div className="grid grid-cols-2 items-center gap-2">
                  <label className="text-[13px]">Semester</label>

                  <input
                    type="text"
                    value={formData.semester}
                    readOnly
                    className="border border-gray-500 h-[30px] px-2 text-[12px]"
                  />
                </div>
              </div>
            </div>

            {/* SCHOLAR + YEAR SECTION */}
            <div className="mt-4 flex flex-wrap items-center gap-5">
              <div className="flex items-center gap-2">
                <label className="text-[13px]">Scholar No</label>

                <input
                  type="text"
                  value={formData.scholarNo}
                  readOnly
                  className="border border-gray-500 h-[30px] w-[110px] px-2 text-[12px]"
                />
              </div>

              <div className="flex flex-wrap gap-5">
                {["1 Year", "2 Year", "3 Year", "4 Year"].map((year) => (
                  <label
                    key={year}
                    className="flex items-center gap-2 text-[12px]"
                  >
                    <input
                      type="radio"
                      name="yearSelected"
                      value={year}
                      checked={formData.yearSelected === year}
                      onChange={handleChange}
                    />

                    {year}
                  </label>
                ))}
              </div>
            </div>

            {/* PENDING FEES */}
            <div className="mt-5">
              <div className="flex items-center gap-3">
                <label className="text-[14px] font-medium">
                  Pending Amount
                </label>

                <input
                  type="text"
                  value={formData.pendingAmount}
                  readOnly
                  className="border border-red-400 bg-red-50 h-[32px] w-[150px] px-2 font-semibold text-red-600"
                />
              </div>
            </div>

            {/* TOTAL FEES */}
            <div className="mt-3">
              <div className="flex items-center gap-3">
                <label className="text-[14px] font-medium">Total Fees</label>

                <input
                  type="text"
                  value={formData.totalFees}
                  readOnly
                  className="border border-green-400 bg-green-50 h-[32px] w-[150px] px-2 font-semibold text-green-700"
                />
              </div>
            </div>

            {/* PAYMENT SECTION */}
            <div className="mt-5 bg-[#fff4f4] border border-[#f1dede]">
              {/* ROW 1 */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 px-4 py-3 border-b border-[#f1dede]">
                <h2 className="text-[15px] md:text-[16px] font-medium text-gray-700">
                  Net Paying Amt.
                </h2>

                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
                  <input
                    type="number"
                    name="netPayingAmt"
                    value={formData.netPayingAmt}
                    onChange={handleChange}
                    className="border border-gray-400 h-[32px] w-full sm:w-[150px] px-2 text-[13px] outline-none"
                  />

                  <label className="flex items-center gap-2 text-[12px] text-gray-700 whitespace-nowrap">
                    <input
                      type="checkbox"
                      name="adjustAmount"
                      checked={formData.adjustAmount}
                      onChange={handleChange}
                    />
                    Adjust Amount
                  </label>
                </div>
              </div>

              {/* ROW 2 */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 px-4 py-3">
                <h2 className="text-[15px] md:text-[16px] font-medium text-gray-700">
                  Total Paying Amt
                </h2>

                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                  <input
                    type="number"
                    name="totalPayingAmt"
                    value={formData.totalPayingAmt}
                    onChange={handleChange}
                    className="border border-gray-400 h-[32px] w-full sm:w-[150px] px-2 text-[13px] outline-none"
                  />

                  <button
                    onClick={handlePayNow}
                    className="bg-[#41a8e7] hover:bg-[#2d98da] text-white h-[34px] px-5 rounded text-[14px] font-medium transition whitespace-nowrap"
                  >
                    Pay Now
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FeePayment;
