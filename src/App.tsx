import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { GameLobby } from './components/GameLobby'

function App() {
  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50">
        <GameLobby />
      </div>
      <Footer />
    </>
  )
}

export default App
