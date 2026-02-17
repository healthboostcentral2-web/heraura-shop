import React from 'react';
import { HashRouter } from 'react-router-dom';
import { ProductProvider } from './context/ProductContext';
import { CartProvider } from './context/CartContext';
import { UserProvider } from './context/UserContext';
import { OrderProvider } from './context/OrderContext';

import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { Home } from './pages/Home';

// RENDER TEST MODE: No routing logic, always show Home.
function App() {
  return (
    <UserProvider>
      <ProductProvider>
        <CartProvider>
          <OrderProvider>
            {/* HashRouter kept to prevent Link/useLocation crashes in children */}
            <HashRouter>
              <div className="flex flex-col min-h-screen">
                <Navbar />
                <CartDrawer />
                <main className="flex-grow pt-0">
                  <Home />
                </main>
                <Footer />
              </div>
            </HashRouter>
          </OrderProvider>
        </CartProvider>
      </ProductProvider>
    </UserProvider>
  );
}

export default App;