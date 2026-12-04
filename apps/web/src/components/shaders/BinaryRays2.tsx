import {
  Shader,
  Ascii,
  CRTScreen,
  Godrays,
  SineWave,
  Swirl,
} from 'shaders/react'

export default function BinaryRays2({ onReady, onUnavailable }) {
  return (
    <Shader disableTelemetry onReady={onReady} onUnavailable={onUnavailable} style={{ width: "100%", height: "100%" }}>
      <CRTScreen
        brightness={2.5}
        colorShift={1.6}
        pixelSize={74}
        scanlineFrequency={150}
        scanlineIntensity={0.5}>
        <Swirl
          blend={55}
          colorA="#010b17"
          colorB="#040617"
          detail={1.7}
          stops={[{ color: "#010b17", position: 0 }, { color: "#040617", position: 1 }]} />
        <Ascii
          cellSize={32}
          characters="01010101010101010101010101 "
          fontFamily="Space Mono"
          spacing={0.3}>
          <Godrays
            center={{
              x: 1,
              y: 0.5
            }}
            density={0.1}
            intensity={0.9}
            rayColor="#bdfc3f"
            speed={1.02}
            spotty={0} />
          <SineWave
            amplitude={0.06}
            color="#ff00bc"
            frequency={0.6}
            position={{
              x: 0.5,
              y: 0
            }}
            softness={0.83}
            thickness={0.09} />
        </Ascii>
      </CRTScreen>
    </Shader>
  )
}
