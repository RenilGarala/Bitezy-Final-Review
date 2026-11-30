import toast from "react-hot-toast";
import { adminService } from "../config";
import axios from "axios";
import { BiCheckShield } from "react-icons/bi";

const RiderAdmin = ({
  rider,
  onVerify,
}: {
  rider: any;
  onVerify: () => void;
}) => {
  const verify = async () => {
    try {
      await axios.patch(
        `${adminService}/api/v1/verify/rider/${rider._id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      toast.success("Rider verified");
      onVerify();
    } catch (error) {
      toast.error("Failed to verify rider");
    }
  };
  return (
    <div className="card card-hover p-5">
      <div className="flex items-center gap-4">
        <img src={rider.picture} className="h-16 w-16 rounded-2xl object-cover" alt="Rider" />
        <div>
          <p className="font-bold">Rider applicant</p>
          <p className="text-xs text-ink-muted">
            Applied {rider.createdAt ? new Date(rider.createdAt).toLocaleDateString() : "recently"}
          </p>
        </div>
      </div>
      <dl className="mt-4 space-y-2 rounded-xl bg-cream p-3 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-ink-soft">Phone</dt>
          <dd className="font-semibold">{rider.phoneNumber}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-ink-soft">Aadhaar</dt>
          <dd className="font-semibold">{rider.aadharNumber}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-ink-soft">DL number</dt>
          <dd className="truncate font-semibold">{rider.drivingLicenseNumber}</dd>
        </div>
      </dl>
      <button className="btn btn-success mt-4 w-full" onClick={verify}>
        <BiCheckShield size={18} /> Verify rider
      </button>
    </div>
  );
};

export default RiderAdmin;
