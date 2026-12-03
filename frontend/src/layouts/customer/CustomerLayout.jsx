
import { Outlet } from "react-router-dom";
import Navbar from "../../pages/customer/components/Navbar";



function CustomerLayout() {
    return (
        <div className="min-h-screen bg-[#101113] text-[#f4f1e9]">

            {/* Customer Navbar */}
            <Navbar />
         <h1>this is customerLayout</h1>
            {/* Customer Page Content */}
            <main>
                <Outlet />
            </main>

        </div>
    );
}

export default CustomerLayout;
