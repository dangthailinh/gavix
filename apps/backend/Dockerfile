# Build the tested jar first: cd apps/backend && ./mvnw verify
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --chown=10001:10001 apps/backend/target/backend-0.0.1-SNAPSHOT.jar app.jar
ENV GAVIX_BIND_ADDRESS=0.0.0.0
USER 10001:10001
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=70", "-jar", "app.jar"]
