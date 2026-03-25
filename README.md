# suilens-microservice-tutorial

**Nama: Zaim Aydin Nazif**


**NPM: 2206082524**


Microservices tutorial implementation for Assignment 1 Part 2.2.

Note: Saya menggunakan AWS infra untuk pengerjaan tutorial ini karena laptop saya penuh dan sangat lambat apabila mengerjakan on-premise


## Run

```bash
docker compose up --build -d
```


## Smoke Test

```bash
curl http://localhost:3001/api/lenses | jq
LENS_ID=$(curl -s http://localhost:3001/api/lenses | jq -r '.[0].id')

curl -X POST http://localhost:3002/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Budi Santoso",
    "customerEmail": "budi@example.com",
    "lensId": "'"$LENS_ID"'",
    "startDate": "2025-03-01",
    "endDate": "2025-03-05"
  }' | jq

docker compose logs notification-service --tail 20
```

## Stop

```bash
docker compose down
```

## Deploy To Kubernetes

### 1. Build and Push Images

```bash
docker login

docker build -t zaimnazif/suilens-2206082524-catalog:latest -f services/catalog-service/Dockerfile services/catalog-service
docker build -t zaimnazif/suilens-2206082524-order:latest -f services/order-service/Dockerfile services/order-service
docker build -t zaimnazif/suilens-2206082524-notification:latest -f services/notification-service/Dockerfile services/notification-service
docker build -t zaimnazif/suilens-2206082524-frontend:latest -f frontend/suilens-frontend/Dockerfile frontend/suilens-frontend

docker push zaimnazif/suilens-2206082524-catalog:latest
docker push zaimnazif/suilens-2206082524-order:latest
docker push zaimnazif/suilens-2206082524-notification:latest
docker push zaimnazif/suilens-2206082524-frontend:latest
```

### 2. Apply Kubernetes Manifests

copy semua isi dari file `namespace.yaml`, `infrastructure.yaml`, dan `applications.yaml` lalu jalankan semua perintah di bawah ini.

```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/infrastructure.yaml
kubectl apply -f k8s/applications.yaml
```

### 3. Verify

```bash
kubectl get pods -n suilens
kubectl get svc -n suilens
```

## Pertanyaan
**1. Berikan tangkapan layar dalam melakukan pembuatan cluster sampai men-deploy aplikasi.**
![Nodes](assets/Nodes.png)
![Join Cluster](assets/Join%20Cluster.png)
![Pods](assets/Pods.png)
![Deploy Nginx](assets/Deploy%20Nginx.png)

**2. Jelaskan apa itu Horizontal Pod Autoscaler dan perannya dalam melakukan scaling pada aplikasi.**

Horizontal Pod Autoscaler (HPA) adalah fitur dalam Kubernetes yang digunakan untuk melakukan scaling jumlah pod secara otomatis berdasarkan metrik tertentu, seperti penggunaan CPU atau memori. HPA bekerja dengan memonitor beban kerja aplikasi, kemudian menambah jumlah pod ketika beban meningkat dan mengurangi jumlah pod ketika beban menurun. Dengan mekanisme ini, aplikasi dapat menyesuaikan kapasitasnya secara dinamis tanpa perlu intervensi manual.

Ketika HPA menambahkan jumlah pod, total penggunaan CPU secara keseluruhan tidak selalu berkurang jika jumlah request tetap sama. Namun, beban kerja akan didistribusikan ke lebih banyak pod sehingga penggunaan CPU per pod menjadi lebih rendah. Hal ini penting karena dapat mengurangi bottleneck pada satu pod, menurunkan latency, serta meningkatkan stabilitas dan ketersediaan aplikasi. Dengan kata lain, HPA tidak bertujuan untuk mengurangi total konsumsi resource, melainkan untuk mendistribusikan beban secara lebih efisien agar performa aplikasi tetap optimal, terutama saat terjadi lonjakan traffic.

Selain itu, HPA memungkinkan sistem untuk merespons perubahan beban dengan cepat dibandingkan scaling pada level infrastruktur seperti penambahan VM, yang membutuhkan waktu lebih lama. Oleh karena itu, HPA berperan penting dalam menjaga keseimbangan antara performa dan efisiensi resource dalam sistem berbasis container.


**3. Misalnya Anda adalah pemilik suatu data center yang memiliki banyak VM dengan beragam spesifikasi.**
**3.1. Hal-hal apa saja yang akan Anda jadikan pertimbangan dalam menentukan server mana yang menjadi control plane dan mana yang menjadi worker?**

Dalam menentukan server yang akan dijadikan sebagai control plane dan worker, beberapa faktor penting perlu dipertimbangkan. Control plane memerlukan spesifikasi yang lebih stabil dan andal karena bertugas mengelola seluruh cluster, sehingga aspek seperti CPU yang cukup, memori besar, serta availability yang tinggi menjadi prioritas utama. Selain itu, control plane sebaiknya ditempatkan pada server dengan konektivitas jaringan yang baik dan latensi rendah. Sementara itu, worker node lebih difokuskan pada kemampuan menjalankan workload, sehingga jumlah CPU core, kapasitas memori, dan kemampuan scaling menjadi faktor utama. Worker juga sebaiknya dapat ditambah atau dikurangi secara fleksibel sesuai kebutuhan aplikasi.

**3.2. Step-step mana saja yang mungkin dapat Anda skip bila membuat cluster melalui cloud provider yang sudah memiliki dedicated service? Berikan penjelasannya.**

Jika menggunakan layanan managed Kubernetes dari cloud provider (seperti EKS, GKE, atau AKS), beberapa langkah manual dapat dihilangkan karena telah diotomatisasi oleh penyedia layanan. Langkah-langkah yang dapat dilewati antara lain instalasi container runtime, instalasi kubeadm, kubelet, dan kubectl pada control plane, serta proses kubeadm init dan konfigurasi control plane secara manual. Selain itu, konfigurasi networking seperti pemasangan CNI juga biasanya sudah disediakan secara default. Hal ini karena cloud provider telah menyediakan control plane sebagai layanan terkelola, sehingga pengguna hanya perlu fokus pada deployment aplikasi dan pengelolaan worker node.

**3.3. Pada tutorial ini, kita mengekspos aplikasi secara langsung melalui metalLB. Apabila kita meng-handle data sensitif, apa yang Anda akan lakukan untuk menambahkan security layer antara metalLB dan pods?**

Untuk menangani data sensitif, diperlukan penambahan lapisan keamanan tambahan antara MetalLB dan pods. Salah satu pendekatan yang dapat dilakukan adalah dengan menggunakan Ingress Controller yang dilengkapi dengan TLS/SSL untuk mengenkripsi komunikasi antara client dan aplikasi. Selain itu, dapat diterapkan juga Network Policy untuk membatasi komunikasi antar pod sehingga hanya layanan tertentu yang dapat mengakses aplikasi. Penggunaan authentication dan authorization, seperti API Gateway atau OAuth, juga dapat menambah keamanan akses. Di sisi lain, penerapan firewall dan pembatasan IP (whitelisting) pada layer jaringan juga penting untuk mencegah akses yang tidak sah. Dengan kombinasi beberapa mekanisme tersebut, keamanan data dapat lebih terjamin meskipun aplikasi diekspos ke jaringan eksternal.

## Docker Image Link
[zaimnazif/suilens-2206082524-catalog](zaimnazif/suilens-2206082524-catalog)


[zaimnazif/suilens-2206082524-order](zaimnazif/suilens-2206082524-order)


[zaimnazif/suilens-2206082524-notification](zaimnazif/suilens-2206082524-notification)

## Swagger setiap service
![Catalog Service](assets/Catalog%20Service.png)
![Order Service](assets/Order%20Service.png)
![Notification Service](assets/Notification%20Service.png)

## Hasil Deployment
![Suilens Pods 1](assets/Suilens%20Pods%201.png)
![Suilens Pods 2](assets/Suilens%20Pods%202.png)