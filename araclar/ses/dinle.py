import sherpa_onnx as so,soundfile as sf,sys,glob,scipy.signal as sg
d='sherpa-onnx-whisper-base/';r=so.OfflineRecognizer.from_whisper(encoder=d+'base-encoder.int8.onnx',decoder=d+'base-decoder.int8.onnx',tokens=d+'base-tokens.txt',language='tr')
for f in sys.argv[1:]:
    x,s=sf.read(f,dtype='float32');x=x.mean(1) if x.ndim>1 else x;x=sg.resample_poly(x,16000,s).astype('float32');st=r.create_stream();st.accept_waveform(16000,x);r.decode_stream(st);print(f,'->',st.result.text)
