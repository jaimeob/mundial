#import <Cocoa/Cocoa.h>
#import <Vision/Vision.h>

int main(int argc, const char * argv[]) {
    @autoreleasepool {
        if (argc < 2) {
            printf("Error: Proporciona la ruta de la imagen.\n");
            return 1;
        }
        
        NSString *imagePath = [NSString stringWithUTF8String:argv[1]];
        NSImage *image = [[NSImage alloc] initWithContentsOfFile:imagePath];
        if (!image) {
            printf("Error: No se pudo cargar la imagen.\n");
            return 1;
        }
        
        CGImageRef cgImage = [image CGImageForProposedRect:NULL context:nil hints:nil];
        if (!cgImage) {
            printf("Error: No se pudo obtener CGImage.\n");
            return 1;
        }
        
        VNImageRequestHandler *handler = [[VNImageRequestHandler alloc] initWithCGImage:cgImage options:@{}];
        VNRecognizeTextRequest *request = [[VNRecognizeTextRequest alloc] initWithCompletionHandler:^(VNRequest * _Nonnull request, NSError * _Nullable error) {
            if (error) {
                NSLog(@"Error en OCR: %@", error);
                return;
            }
            for (VNRecognizedTextObservation *observation in request.results) {
                VNRecognizedText *candidate = [[observation topCandidates:1] firstObject];
                if (candidate) {
                    printf("%s\n", [candidate.string UTF8String]);
                }
            }
        }];
        
        request.recognitionLevel = VNRequestTextRecognitionLevelAccurate;
        request.usesLanguageCorrection = YES;
        
        NSError *error = nil;
        [handler performRequests:@[request] error:&error];
        if (error) {
            NSLog(@"Error al realizar solicitudes: %@", error);
        }
    }
    return 0;
}
