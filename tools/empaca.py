import subprocess,imageio_ffmpeg as f,os
D=os.path.dirname(os.path.abspath(__file__)); S=D+'/../web/public/s/'; F=f.get_ffmpeg_exe()
subprocess.run([F,'-y','-loglevel','error','-i',D+'/barrio.wav','-b:a','160k',S+'barrio.mp3']); [subprocess.run([F,'-y','-loglevel','error','-i',f'{D}/loop{b}.wav','-ac','1','-sample_fmt','s16',S+f'loop{b}.flac']) for b in(92,132)]
