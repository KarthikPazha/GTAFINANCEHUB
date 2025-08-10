# Backend

Spring Boot 3 microservices with a Cloud Gateway.

Modules:
- api-gateway (8080)
- auth-service (8081)
- accounts-service (8082)
- transactions-service (8083)
- loans-service (8084)
- common-lib

Build all:
- mvn -q -T1C -DskipTests package

Run locally (in separate terminals):
- api-gateway: mvn -q -pl api-gateway -am spring-boot:run
- auth-service: mvn -q -pl auth-service -am spring-boot:run
- accounts-service: mvn -q -pl accounts-service -am spring-boot:run
- transactions-service: mvn -q -pl transactions-service -am spring-boot:run
- loans-service: mvn -q -pl loans-service -am spring-boot:run
