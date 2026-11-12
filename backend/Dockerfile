# syntax=docker/dockerfile:1@sha256:4edf897a3ffa55b89f906fc8cc78afdb3f1834cc9c7083565e611a8a7d5fe99e
FROM eclipse-temurin:21-jdk-jammy@sha256:432e54724c3e57d1846aeb886f4d339f3b0522931c4e64119c2797013b7cfc3c AS dependencies
WORKDIR /workspace
COPY .mvn/ .mvn/
COPY --chmod=755 mvnw ./mvnw
COPY pom.xml ./pom.xml
RUN ./mvnw --batch-mode --no-transfer-progress dependency:go-offline

# Tests use an isolated PostgreSQL service, never a mounted Docker socket.
FROM dependencies AS test
COPY src/ src/
CMD ["./mvnw", "--batch-mode", "--no-transfer-progress", "verify"]

FROM test AS package
RUN ./mvnw --batch-mode --no-transfer-progress -DskipTests package \
    && cp target/backend-*.jar /workspace/application.jar

FROM eclipse-temurin:21-jre-jammy@sha256:dff6eb46527bd293a3c06bbbe9e64e8c9f91f01905b5abbdad31761c03059d2c AS runtime
RUN command -v curl \
    && groupadd --gid 10001 gavix \
    && useradd --uid 10001 --gid gavix --no-create-home --shell /usr/sbin/nologin gavix
WORKDIR /app
COPY --from=package --chown=gavix:gavix /workspace/application.jar ./application.jar
USER 10001:10001
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=65 -XX:+ExitOnOutOfMemoryError"
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=5s --start-period=60s --retries=6 \
    CMD curl --fail --silent --max-time 4 http://127.0.0.1:8080/actuator/health >/dev/null || exit 1
ENTRYPOINT ["java", "-jar", "/app/application.jar"]
