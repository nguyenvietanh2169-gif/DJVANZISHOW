#!/bin/bash
echo "Creating public directory structure..."
mkdir -p public/assets public/images public/gallery public/gallery/show public/music

echo "Downloading base assets..."
curl -s -L -o public/favicon.svg https://vanziondabeat.vercel.app/favicon.svg
curl -s -L -o public/assets/logo-BhlImBGI.png https://vanziondabeat.vercel.app/assets/logo-BhlImBGI.png
curl -s -L -o public/assets/human-C246AUnD.png https://vanziondabeat.vercel.app/assets/human-C246AUnD.png
curl -s -L -o public/assets/robot-B1_Qhbnm.png https://vanziondabeat.vercel.app/assets/robot-B1_Qhbnm.png
curl -s -L -o public/images/club-stage.jpg https://vanziondabeat.vercel.app/images/club-stage.jpg
curl -s -L -o public/images/performance-close.jpg https://vanziondabeat.vercel.app/images/performance-close.jpg
curl -s -L -o public/images/hero-portrait.jpg https://vanziondabeat.vercel.app/images/hero-portrait.jpg

echo "Downloading music cover arts & gallery items..."
curl -s -L -o "public/gallery/vanzi f1 edit.jpg" "https://vanziondabeat.vercel.app/gallery/vanzi%20f1%20edit.jpg"
curl -s -L -o "public/gallery/anh vanzi 12.jpg" "https://vanziondabeat.vercel.app/gallery/anh%20vanzi%2012.jpg"
curl -s -L -o "public/gallery/IMG_9569.jpg" "https://vanziondabeat.vercel.app/gallery/IMG_9569.jpg"
curl -s -L -o "public/gallery/IMG_9312.jpg" "https://vanziondabeat.vercel.app/gallery/IMG_9312.jpg"
curl -s -L -o "public/gallery/2959F730-64B7-41BD-8620-E6D494362380.jpg" "https://vanziondabeat.vercel.app/gallery/2959F730-64B7-41BD-8620-E6D494362380.jpg"
curl -s -L -o "public/images/kaizen-club.jpg" "https://vanziondabeat.vercel.app/images/kaizen-club.jpg"
curl -s -L -o "public/images/f1-racer.jpg" "https://vanziondabeat.vercel.app/images/f1-racer.jpg"
curl -s -L -o "public/images/balenciaga-blue.jpg" "https://vanziondabeat.vercel.app/images/balenciaga-blue.jpg"
curl -s -L -o "public/images/friends-booth-1.jpg" "https://vanziondabeat.vercel.app/images/friends-booth-1.jpg"
curl -s -L -o "public/images/friends-stage.jpg" "https://vanziondabeat.vercel.app/images/friends-stage.jpg"
curl -s -L -o "public/images/friends-booth-2.jpg" "https://vanziondabeat.vercel.app/images/friends-booth-2.jpg"
curl -s -L -o "public/images/penthouse-portrait.jpg" "https://vanziondabeat.vercel.app/images/penthouse-portrait.jpg"

echo "Downloading show moments..."
curl -s -L -o "public/gallery/show/IMG_0097.JPG" "https://vanziondabeat.vercel.app/gallery/show/IMG_0097.JPG"
curl -s -L -o "public/gallery/show/484809765_960371929623079_2202573474252920259_n.jpg" "https://vanziondabeat.vercel.app/gallery/show/484809765_960371929623079_2202573474252920259_n.jpg"
curl -s -L -o "public/gallery/show/484890275_961088009551471_8778091926097455371_n.jpg" "https://vanziondabeat.vercel.app/gallery/show/484890275_961088009551471_8778091926097455371_n.jpg"
curl -s -L -o "public/gallery/show/IMG_0098.JPG" "https://vanziondabeat.vercel.app/gallery/show/IMG_0098.JPG"
curl -s -L -o "public/gallery/show/484993629_959867376340201_3404273182109211280_n.jpg" "https://vanziondabeat.vercel.app/gallery/show/484993629_959867376340201_3404273182109211280_n.jpg"
curl -s -L -o "public/gallery/show/485004195_960246179635654_450419896515082030_n.jpg" "https://vanziondabeat.vercel.app/gallery/show/485004195_960246179635654_450419896515082030_n.jpg"
curl -s -L -o "public/gallery/show/IMG_0100.JPG" "https://vanziondabeat.vercel.app/gallery/show/IMG_0100.JPG"
curl -s -L -o "public/gallery/show/485579790_960718872921718_4885328115208143225_n.jpg" "https://vanziondabeat.vercel.app/gallery/show/485579790_960718872921718_4885328115208143225_n.jpg"
curl -s -L -o "public/gallery/show/485727424_3562261694068364_1764924610546573723_n.jpg" "https://vanziondabeat.vercel.app/gallery/show/485727424_3562261694068364_1764924610546573723_n.jpg"
curl -s -L -o "public/gallery/show/IMG_0103.JPG" "https://vanziondabeat.vercel.app/gallery/show/IMG_0103.JPG"
curl -s -L -o "public/gallery/show/IMG_1465.JPG" "https://vanziondabeat.vercel.app/gallery/show/IMG_1465.JPG"
curl -s -L -o "public/gallery/show/135552272_2504632613164616_2798930206340704749_n.jpg" "https://vanziondabeat.vercel.app/gallery/show/135552272_2504632613164616_2798930206340704749_n.jpg"
curl -s -L -o "public/gallery/show/IMG_5087.JPG" "https://vanziondabeat.vercel.app/gallery/show/IMG_5087.JPG"

echo "Downloading audio tracks (intro & music library)..."
curl -s -L -o public/intro.mp3 https://vanziondabeat.vercel.app/intro.mp3
curl -s -L -o "public/music/ALL NIGHT.mp3" "https://vanziondabeat.vercel.app/music/ALL%20NIGHT.mp3"
curl -s -L -o "public/music/CHINA DANCE.mp3" "https://vanziondabeat.vercel.app/music/CHINA%20DANCE.mp3"
curl -s -L -o "public/music/DAME UN GRR .mp3" "https://vanziondabeat.vercel.app/music/DAME%20UN%20GRR%20.mp3"
curl -s -L -o "public/music/Justin Bieber - Beauty And A Beat ft. Nicki Minaj .mp3" "https://vanziondabeat.vercel.app/music/Justin%20Bieber%20-%20Beauty%20And%20A%20Beat%20ft.%20Nicki%20Minaj%20.mp3"
curl -s -L -o "public/music/Rock It - Wilkinson Remix.mp3" "https://vanziondabeat.vercel.app/music/Rock%20It%20-%20Wilkinson%20Remix.mp3"

echo "Downloading new tracks from Google Drive..."
curl -s -L -o "public/music/DAO BUOC HONG KONG - VANZI.mp3" "https://docs.google.com/uc?export=download&id=1VzpxNJaow8o7z3sumT3jLePV1qa_rySo"
curl -s -L -o "public/music/DUA EM VE - VANZI.mp3" "https://docs.google.com/uc?export=download&id=1pncUvP3FYRrNmhKk03Ko3LSOHATKkKsT"
curl -s -L -o "public/music/DUNG LAM TRAI TIM ANH DAU - VANZI.mp3" "https://docs.google.com/uc?export=download&id=1YsWIUWzu9k283cSa0mEMKKclnNSnHXHW"
curl -s -L -o "public/music/EM KHONG QUAY VE - VANZI.mp3" "https://docs.google.com/uc?export=download&id=1xG2QJhVa2XSlOpRsuxos9tMBXFneWJf-"
curl -s -L -o "public/music/HEN HO NHUNG KHONG YEU - VANZI.mp3" "https://docs.google.com/uc?export=download&id=1nH90lW1fvt-KwmPvhLp-DQR2KSHObE0C"
curl -s -L -o "public/music/TA SAY KHONG PHAI VI MEN - VANZI.mp3" "https://docs.google.com/uc?export=download&id=1qZC7mfNNwNPNNXX-mWYpxLfj2qVDjB59"
curl -s -L -o "public/music/TUYET YEU THUONG - VANZI.mp3" "https://docs.google.com/uc?export=download&id=1igCIU1tiB8uK5d5TPnBd3IswOjEfwSz5"

echo "All assets downloaded successfully!"
