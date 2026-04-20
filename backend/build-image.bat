docker build -t laravel-image:0.1.0 -f docker/Dockerfile .

docker run -d -p 9998:80 -t laravel-image:0.1.0